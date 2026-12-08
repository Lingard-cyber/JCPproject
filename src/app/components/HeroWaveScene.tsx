'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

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
  uniform vec2 uResolution;

  float band(float y, float edgeA, float edgeB, float feather) {
    float lower = min(edgeA, edgeB);
    float upper = max(edgeA, edgeB);
    return smoothstep(lower - feather, lower + feather, y)
      * (1.0 - smoothstep(upper - feather, upper + feather, y));
  }

  float edgeGlow(float y, float edge, float pixel, float spread) {
    return exp(-abs(y - edge) / (pixel * spread));
  }

  void main() {
    vec2 p = vec2(vUv.x, 1.0 - vUv.y);
    float x = p.x;
    float y = p.y;
    float time = uTime * 0.3;
    float pixel = 1.0 / max(uResolution.y, 1.0);

    vec3 color = mix(vec3(0.005, 0.0018, 0.0004), vec3(0.012, 0.004, 0.0008), smoothstep(0.0, 1.0, y));
    float upperGlow = exp(-((x - 0.22) * (x - 0.22) / 0.09 + (y - 0.12) * (y - 0.12) / 0.035));
    float lowerGlow = exp(-((x - 0.86) * (x - 0.86) / 0.14 + (y - 0.86) * (y - 0.86) / 0.07));
    color += vec3(0.075, 0.014, 0.001) * upperGlow;
    color += vec3(0.058, 0.010, 0.0008) * lowerGlow;

    float topA = 0.29 - 0.96 * x
      + 0.03 * sin(x * 5.2 + time)
      + 0.012 * sin(x * 10.0 - time * 0.7);
    float topB = topA + 0.17 - 0.035 * x;
    float topC = 0.13 - 0.55 * x
      + 0.02 * sin(x * 6.0 - time * 0.75)
      + 0.008 * sin(x * 3.0 + time * 0.55);
    float topD = topC + 0.085;
    float topFadeA = 1.0 - smoothstep(0.34, 0.49, x);
    float topFadeB = 1.0 - smoothstep(0.34, 0.55, x);
    float topBandA = band(y, topA, topB, pixel * 2.0) * topFadeA;
    float topBandB = band(y, topC, topD, pixel * 2.0) * topFadeB;
    float topShade = smoothstep(topA, topB, y);
    color = mix(color, mix(vec3(0.032, 0.007, 0.0008), vec3(0.112, 0.018, 0.001), topShade), topBandA * 0.92);
    color = mix(color, vec3(0.055, 0.010, 0.001), topBandB * 0.8);

    float bottomA = 0.97 - 0.42 * (x - 0.34)
      + 0.055 * exp(-((x - 0.79) * (x - 0.79) / 0.018))
      + 0.035 * sin(x * 5.0 + time * 0.8)
      + 0.012 * sin(x * 10.0 - time);
    float bottomB = bottomA + 0.15;
    float bottomC = 1.32 - 0.55 * x
      + 0.02 * sin(x * 6.0 - time * 0.65)
      + 0.008 * sin(x * 3.0 + time * 0.6);
    float bottomD = bottomC + 0.12;
    float bottomFadeA = smoothstep(0.34, 0.49, x);
    float bottomFadeB = smoothstep(0.55, 0.68, x);
    float bottomBandA = band(y, bottomA, bottomB, pixel * 2.0) * bottomFadeA;
    float bottomBandB = band(y, bottomC, bottomD, pixel * 2.0) * bottomFadeB;
    float bottomShade = smoothstep(bottomA, bottomB, y);
    color = mix(color, mix(vec3(0.035, 0.008, 0.0008), vec3(0.122, 0.020, 0.001), bottomShade), bottomBandA * 0.92);
    color = mix(color, vec3(0.060, 0.011, 0.001), bottomBandB * 0.82);

    float topEdgeLight = edgeGlow(y, topA, pixel, 2.0) * topFadeA
      + edgeGlow(y, topC, pixel, 2.2) * topFadeB * 0.65;
    float bottomEdgeLight = edgeGlow(y, bottomA, pixel, 2.0) * bottomFadeA
      + edgeGlow(y, bottomC, pixel, 2.2) * bottomFadeB * 0.72;
    float topHalo = edgeGlow(y, topA, pixel, 24.0) * topFadeA;
    float bottomHalo = edgeGlow(y, bottomA, pixel, 26.0) * bottomFadeA;
    color += vec3(0.47, 0.085, 0.005) * topHalo * 0.22;
    color += vec3(0.64, 0.140, 0.013) * bottomHalo * 0.19;
    color += vec3(0.82, 0.290, 0.063) * topEdgeLight * 0.36;
    color += vec3(1.00, 0.500, 0.156) * bottomEdgeLight * 0.40;

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`

export default function HeroWaveScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return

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

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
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

    const timer = new THREE.Timer()
    timer.connect(document)
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let inView = true

    const renderFrame = () => {
      timer.update()
      material.uniforms.uTime.value = timer.getElapsed()
      renderer.render(scene, camera)
      if (!motionQuery.matches && inView && !document.hidden) {
        frame = window.requestAnimationFrame(renderFrame)
      }
    }

    const setSize = () => {
      const { width, height } = host.getBoundingClientRect()
      if (!width || !height) return

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25))
      renderer.setSize(width, height, false)
      ;(material.uniforms.uResolution.value as THREE.Vector2).set(width, height)
      renderer.render(scene, camera)
    }

    const start = () => {
      window.cancelAnimationFrame(frame)
      if (!motionQuery.matches && inView && !document.hidden) {
        frame = window.requestAnimationFrame(renderFrame)
      } else {
        material.uniforms.uTime.value = 0
        renderer.render(scene, camera)
      }
    }

    const resizeObserver = new ResizeObserver(setSize)
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      start()
    })
    const handleVisibility = () => start()

    resizeObserver.observe(host)
    visibilityObserver.observe(host)
    document.addEventListener('visibilitychange', handleVisibility)
    motionQuery.addEventListener('change', start)
    setSize()
    start()

    return () => {
      window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      document.removeEventListener('visibilitychange', handleVisibility)
      motionQuery.removeEventListener('change', start)
      timer.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [])

  return <canvas ref={canvasRef} className="np-hero-scene" aria-hidden="true" />
}
