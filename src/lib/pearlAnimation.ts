// The server writes this function's source into the page, so it can only use what is declared inside it.
export function startPearlAnimation(canvas: HTMLCanvasElement) {
    if (canvas.dataset.animated) return
    canvas.dataset.animated = 'true'

    const vertexSource = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'

    const fragmentSource = `
precision highp float;
uniform vec2 resolution;
uniform float seconds;

float h(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float n(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(h(i), h(i + vec2(1, 0)), f.x),
    mix(h(i + vec2(0, 1)), h(i + 1.), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0., a = .5;
  for (int i = 0; i < 5; i++) {
    v += a * n(p);
    p = p * 2.02 + vec2(1.7, 9.2);
    a *= .5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution.y;
  uv = vec2(uv.x * 1.1 + uv.y * .35, uv.y * .55) * 1.21;
  float s = seconds * .035;
  vec2 q = vec2(fbm(uv + vec2(0., s)), fbm(uv + vec2(5.2, 1.3) - s));
  vec2 w = vec2(
    fbm(uv + 3.2 * q + vec2(1.7, 9.2) + s * 1.3),
    fbm(uv + 3.2 * q + vec2(8.3, 2.8) - s)
  );
  float f = fbm(uv + 3.6 * w);
  float sheen = pow(smoothstep(.42, .9, f), 2.2);
  float ridge = pow(1. - abs(sin(f * 9. + w.x * 4.)), 6.);
  vec3 base = mix(
    vec3(.80, .78, .745),
    vec3(.96, .95, .93),
    smoothstep(.15, .85, f)
  );
  vec3 ir = .5 + .5 * cos(6.2831 * (f * 1.3 + w.y * .8 + vec3(0., .33, .67)));
  vec3 c = base + (ir - .5) * .022 * (.3 + ridge) + sheen * .2 + ridge * .06;
  gl_FragColor = vec4(c * vec3(1., .99, .975), 1.);
}`

    const maxPixelRatio = 1.5
    const resolutionScale = 0.6

    function createProgram(gl: WebGLRenderingContext) {
        const program = gl.createProgram()
        const sources = [
            [gl.VERTEX_SHADER, vertexSource],
            [gl.FRAGMENT_SHADER, fragmentSource],
        ] as const

        for (const [type, source] of sources) {
            const shader = gl.createShader(type)
            if (!shader) return null
            gl.shaderSource(shader, source)
            gl.compileShader(shader)
            gl.attachShader(program, shader)
            gl.deleteShader(shader)
        }

        gl.linkProgram(program)
        return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
    }

    function createPearl(gl: WebGLRenderingContext) {
        const program = createProgram(gl)
        if (!program) return null

        gl.useProgram(program)

        const buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        const position = gl.getAttribLocation(program, 'p')
        gl.enableVertexAttribArray(position)
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

        const resolution = gl.getUniformLocation(program, 'resolution')
        const seconds = gl.getUniformLocation(program, 'seconds')

        return {
            resize(width: number, height: number) {
                gl.viewport(0, 0, width, height)
                gl.uniform2f(resolution, width, height)
            },
            draw(time: number) {
                gl.uniform1f(seconds, time)
                gl.drawArrays(gl.TRIANGLES, 0, 3)
            },
            dispose() {
                gl.deleteBuffer(buffer)
                gl.deleteProgram(program)
            },
        }
    }

    const pageIsChanging = () =>
        CSS.supports('selector(:active-view-transition)') &&
        document.documentElement.matches(':active-view-transition')

    const gl = canvas.getContext('webgl', {
        antialias: false,
        premultipliedAlpha: false,
    })
    const pearl = gl && createPearl(gl)
    if (!pearl) return

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
    const longestStep = 50
    let seconds = Math.random() * 100
    let lastFrame = performance.now()
    let visible = true

    const resizeObserver = new ResizeObserver(() => {
        const quality = Math.min(devicePixelRatio, maxPixelRatio) * resolutionScale
        canvas.width = Math.max(2, Math.trunc(canvas.clientWidth * quality))
        canvas.height = Math.max(2, Math.trunc(canvas.clientHeight * quality))
        pearl.resize(canvas.width, canvas.height)
        pearl.draw(seconds)
    })
    resizeObserver.observe(canvas)

    const intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
    })
    intersectionObserver.observe(canvas)

    const stop = () => {
        resizeObserver.disconnect()
        intersectionObserver.disconnect()
        pearl.dispose()
    }

    const animate = (milliseconds: number) => {
        if (!canvas.isConnected) return stop()
        if (visible && !reducedMotion.matches && !pageIsChanging()) {
            seconds += Math.min(milliseconds - lastFrame, longestStep) / 1000
            pearl.draw(seconds)
        }
        lastFrame = milliseconds
        requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
}
