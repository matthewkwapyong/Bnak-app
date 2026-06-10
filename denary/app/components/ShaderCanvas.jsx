"use client";

import React, { useEffect, useRef } from "react";

export default function ShaderCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) {
      console.error("WebGL not supported");
      return;
    }

    // Vertex Shader Source: Full-screen quad
    const vsSource = `
      attribute vec2 aPosition;
      void main() {
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    // Fragment Shader Source: 4-octave layered noise + high frequency grain at 0.05 opacity
    const fsSource = `
      precision highp float;
      uniform vec2 uResolution;
      uniform float uTime;

      // 2D Noise helper
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }

      void main() {
        // Normalize fragment coordinates
        vec2 uv = gl_FragCoord.xy / uResolution.xy;

        // Slow drifting coordinates for the noise octaves
        vec2 p = uv + uTime * 0.1;

        // Multi-octave noise layered 4 times (Frequencies: 0.8, 2.0, 4.0, 8.0)
        float n1 = noise(p * 0.8) * 1.0;
        float n2 = noise(p * 2.0) * 0.5;
        float n3 = noise(p * 4.0) * 0.25;
        float n4 = noise(p * 8.0) * 0.125;

        // Summed and normalized noise
        float noiseVal = (n1 + n2 + n3 + n4) / 1.875;

        // Base high-frequency grain formula from spec
        float grain = fract(sin(dot(uv + uTime * 0.1, vec2(12.9898, 78.233))) * 43758.5453);

        // Mix organic FBM noise with high frequency grain for texture depth
        float combinedNoise = mix(noiseVal, grain, 0.4);

        // Near-black base color: #0a0a0a
        vec3 baseColor = vec3(0.0392, 0.0392, 0.0392);

        // Color output: mix(baseColor, vec3(n), 0.05) - felt, not seen
        vec3 finalColor = mix(baseColor, vec3(combinedNoise), 0.05);

        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    // Helper to compile a shader
    function compileShader(source, type) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vertexShader = compileShader(vsSource, gl.VERTEX_SHADER);
    const fragmentShader = compileShader(fsSource, gl.FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) return;

    // Link Vertex and Fragment Shaders into a Program
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Shader link error:", gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Set up viewport quad coordinates (2 triangles covering full clip space)
    const vertices = new Float32Array([
      -1.0, -1.0, 1.0, -1.0, -1.0, 1.0, -1.0, 1.0, 1.0, -1.0, 1.0, 1.0,
    ]);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const aPosition = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    // Get locations for shader uniforms
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uTime = gl.getUniformLocation(program, "uTime");

    // Check device capabilities (concurrency < 4 indicates lower-spec processors)
    const isLowEnd =
      typeof navigator !== "undefined" && navigator.hardwareConcurrency < 4;

    // Handles window resizing to adjust canvas layout
    function resize() {
      if (!canvas) return;
      const width = window.innerWidth;
      const height = window.innerHeight;

      canvas.width = width;
      canvas.height = height;

      gl.viewport(0, 0, width, height);
      gl.uniform2f(uResolution, width, height);
    }

    window.addEventListener("resize", resize);
    resize();

    // Render loop variables
    let animationFrameId;
    let startTime = performance.now();

    function render() {
      const currentTime = performance.now();
      const elapsedSeconds = (currentTime - startTime) / 1000.0;

      // uTime uniform increments at exactly 0.00006 per frame (approx 0.0036 per second at 60fps)
      const slowTime = elapsedSeconds * 0.0036;

      gl.uniform1f(uTime, slowTime);

      // Render quad
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Continue animation loop only if hardware is not low-end
      if (!isLowEnd) {
        animationFrameId = requestAnimationFrame(render);
      }
    }

    // Start rendering
    render();

    // Cleanup resources and event listeners upon component unmount
    return () => {
      window.removeEventListener("resize", resize);
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      gl.deleteBuffer(buffer);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 0,
        pointerEvents: "none",
        display: "block",
        backgroundColor: "#0a0a0a",
      }}
    />
  );
}
