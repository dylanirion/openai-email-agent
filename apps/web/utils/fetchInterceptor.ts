type FetchInterceptor = (
  input: string | URL | Request,
  init?: RequestInit
) => Promise<Response>

let originalFetch: typeof fetch

function createFetchInterceptor(handler: FetchInterceptor): typeof fetch {
  return async function interceptedFetch(
    input: string | URL | Request,
    init?: RequestInit
  ): Promise<Response> {
    if (!originalFetch) {
      originalFetch = globalThis.fetch
    }
    return handler(input, init)
  }
}

async function streamToBufferSource(stream: ReadableStream) {
  const reader = stream.getReader()
  const chunks = []

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
  }

  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.byteLength, 0)
  const buffer = new Uint8Array(totalLength)

  let offset = 0
  for (const chunk of chunks) {
    buffer.set(new Uint8Array(chunk), offset)
    offset += chunk.byteLength
  }

  return buffer.buffer
}

async function calculateBodyHash(stream: ReadableStream): Promise<string> {
  const buffer = await streamToBufferSource(stream)
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", buffer)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("")

  return hashHex
}

export async function withXAmzContentSha256<T>(
  fn: () => Promise<T>
): Promise<T> {
  // Store original fetch
  originalFetch = globalThis.fetch
  const interceptor = createFetchInterceptor(async (input, init) => {
    //TODO: I get stuck in a loop here when going "back" on an intercepted route
    const request = new Request(input, init)
    const { method, headers } = request
    if (!["POST", "PUT"].includes(method || "GET")) {
      return originalFetch(request)
    }
    // sign only if request is to a Server Action
    if (headers && headers.has("Next-Action")) {
      const { body } = request.clone()
      const hash = await calculateBodyHash(body)
      request.headers.set("x-amz-content-sha256", hash)
    }

    return originalFetch(request)
  })

  // Replace global fetch
  globalThis.fetch = interceptor
  return await fn().finally(() => {
    globalThis.fetch = originalFetch
  })
}
