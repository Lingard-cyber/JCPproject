'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

type ServicePageBackdropProps = {
  paused?: boolean
  className?: string
  wrapped?: boolean
}

const vertexShader = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform vec2 uResolution;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float waveBand(float y, float center, float thickness, float feather) {
    float halfW = thickness * 0.5;
    return smoothstep(center - halfW - feather, center - halfW + feather, y)
      * (1.0 - smoothstep(center + halfW - feather, center + halfW + feather, y));
  }

  float rimGlow(float y, float edge, float width) {
    return exp(-abs(y - edge) / max(width, 0.002));
  }

  void main() {
    vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
    float x = uv.x;
    float y = uv.y;
    float t = uTime * 0.24;
    float scrollShift = uScroll * 0.85;
    float aspect = max(uResolution.x / max(uResolution.y, 1.0), 0.5);

    // Neutral dark charcoal cyclorama base (linear RGB) with restrained warm studio rim glints.
    vec3 col = mix(vec3(0.004, 0.004, 0.004), vec3(0.011, 0.011, 0.011), smoothstep(0.0, 1.0, y));

    float curveA = 0.24 + 0.17 * sin(x * 3.1 + t + scrollShift * 0.7)
      + 0.045 * cos(x * 6.4 - t * 0.7);
    float curveB = 0.56 + 0.14 * cos(x * 2.6 - t * 0.8 + scrollShift * 1.1)
      + 0.038 * sin(x * 5.8 + t * 0.5);
    float curveC = 0.84 + 0.11 * sin(x * 3.8 + t * 0.65 - scrollShift * 0.9);

    float bandA = waveBand(y, curveA, 0.26, 0.13);
    float bandB = waveBand(y, curveB, 0.23, 0.12);
    float bandC = waveBand(y, curveC, 0.21, 0.12);

    vec3 deepCharcoal = vec3(0.018, 0.018, 0.018);
    vec3 softCharcoal = vec3(0.036, 0.034, 0.032);
    vec3 amberHalo = vec3(0.28, 0.045, 0.004);
    vec3 copperRim = vec3(0.56, 0.13, 0.015);
    vec3 honeyGlint = vec3(1.0, 0.50, 0.156);

    col = mix(col, deepCharcoal, bandA * 0.52);
    col = mix(col, softCharcoal, bandB * 0.42);
    col = mix(col, deepCharcoal, bandC * 0.46);

    float edgeA = rimGlow(y, curveA - 0.10, 0.026);
    float edgeB = rimGlow(y, curveB + 0.085, 0.032);
    float edgeC = rimGlow(y, curveC - 0.075, 0.028);
    float haloA = rimGlow(y, curveA - 0.10, 0.11);
    float haloB = rimGlow(y, curveB + 0.085, 0.12);

    col += amberHalo * (haloA * 0.065 + haloB * 0.045);
    col += copperRim * edgeA * 0.075;
    col += honeyGlint * edgeB * 0.045;
    col += copperRim * edgeC * 0.06;

    // Restrained mouse-tracked key light in linear space so hero foreground stays high-contrast.
    vec2 p = vec2(uPointer.x * aspect, uPointer.y);
    vec2 cur = vec2(x * aspect, y);
    float dist = distance(cur, p);
    float keySpot = exp(-dist * dist * 3.1);
    col += copperRim * keySpot * 0.07;
    col += copperRim * exp(-dist * dist * 8.2) * 0.032;

    float grain = (hash(gl_FragCoord.xy + fract(t) * 32.0) - 0.5) * 0.007;
    col = clamp(col + grain, 0.0, 0.15);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

export default function ServicePageBackdrop({
  paused = false,
  className = '',
  wrapped = false,
}: ServicePageBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pausedRef = useRef(paused)
  pausedRef.current = paused
  const wakeRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    wakeRef.current?.()
  }, [paused])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return

    const pointerZone = host.closest('section') ?? host

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: 'low-power',
      })
    } catch {
      return
    }

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10)
    camera.position.z = 1

    const pointerTarget = { x: 0.72, y: 0.28 }
    const pointerCurrent = { x: 0.72, y: 0.28 }
    let scrollTarget = 0
    let scrollCurrent = 0
    let inView = true

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uPointer: { value: new THREE.Vector2(pointerCurrent.x, pointerCurrent.y) },
        uResolution: { value: new THREE.Vector2(1, 1) },
      },
      vertexShader,
      fragmentShader,
      transparent: false,
      depthWrite: false,
      toneMapped: false,
    })

    const geometry = new THREE.PlaneGeometry(2, 2)
    scene.add(new THREE.Mesh(geometry, material))
    renderer.setClearColor(0x0B0401, 1)

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let lastStamp = 0
    let elapsed = 0

    const updateScrollTarget = () => {
      const rect = pointerZone.getBoundingClientRect()
      const total = Math.max(rect.height, window.innerHeight, 1)
      scrollTarget = Math.min(1, Math.max(0, -rect.top / total))
    }

    const setSize = () => {
      const width = host.clientWidth
      const height = host.clientHeight
      if (!width || !height) return
      const scale = Math.min(1, 1280 / width, 960 / height)
      const renderW = Math.max(1, Math.round(width * scale))
      const renderH = Math.max(1, Math.round(height * scale))
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15))
      renderer.setSize(renderW, renderH, false)
      ;(material.uniforms.uResolution.value as THREE.Vector2).set(renderW, renderH)
      renderer.render(scene, camera)
    }

    const renderLoop = (now: number) => {
      frame = 0
      if (document.hidden || !inView) return

      const dt = lastStamp ? Math.min((now - lastStamp) / 1000, 0.08) : 0
      lastStamp = now

      const reduced = motionQuery.matches
      const isStatic = reduced || pausedRef.current
      if (!isStatic) {
        elapsed += dt
      }

      const ease = reduced ? 1 : 1 - Math.exp(-dt * 6)
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * ease
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * ease
      scrollCurrent += (scrollTarget - scrollCurrent) * ease

      material.uniforms.uTime.value = elapsed
      material.uniforms.uScroll.value = scrollCurrent
      ;(material.uniforms.uPointer.value as THREE.Vector2).set(pointerCurrent.x, pointerCurrent.y)
      renderer.render(scene, camera)

      const needsSettle =
        Math.abs(pointerTarget.x - pointerCurrent.x) > 0.001 ||
        Math.abs(pointerTarget.y - pointerCurrent.y) > 0.001 ||
        Math.abs(scrollTarget - scrollCurrent) > 0.001

      if (!isStatic || needsSettle) {
        frame = window.requestAnimationFrame(renderLoop)
      }
    }

    const wake = () => {
      if (frame || document.hidden || !inView) return
      lastStamp = 0
      frame = window.requestAnimationFrame(renderLoop)
    }
    wakeRef.current = wake

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || motionQuery.matches || pausedRef.current) return
      const rect = pointerZone.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointerTarget.x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
      pointerTarget.y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
      wake()
    }

    const onScroll = () => {
      if (!inView) return
      updateScrollTarget()
      wake()
    }

    const onMotionChange = () => {
      wake()
    }

    const observer = new ResizeObserver(setSize)
    observer.observe(host)

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting)
        if (inView) {
          updateScrollTarget()
          wake()
        } else if (frame) {
          window.cancelAnimationFrame(frame)
          frame = 0
        }
      },
      { threshold: 0.01 }
    )
    intersectionObserver.observe(pointerZone)

    setSize()
    updateScrollTarget()
    scrollCurrent = scrollTarget
    wake()

    window.addEventListener('scroll', onScroll, { passive: true })
    pointerZone.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('visibilitychange', wake)
    motionQuery.addEventListener('change', onMotionChange)

    return () => {
      window.cancelAnimationFrame(frame)
      wakeRef.current = null
      observer.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('scroll', onScroll)
      pointerZone.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('visibilitychange', wake)
      motionQuery.removeEventListener('change', onMotionChange)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  if (wrapped) {
    return (
      <div className="np-hero-backdrop-wrap" aria-hidden="true">
        <canvas
          ref={canvasRef}
          className={className ? `np-hero-backdrop-canvas ${className}` : 'np-hero-backdrop-canvas'}
        />
        <div className="np-hero-backdrop-scrim" />
      </div>
    )
  }

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}
