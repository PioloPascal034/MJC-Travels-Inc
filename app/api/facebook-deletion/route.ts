import { NextResponse } from 'next/server'
import crypto from 'crypto'

// Facebook Data Deletion Callback handler
// - Accepts POST requests with a `signed_request` (form-encoded or JSON)
// - Optionally verifies the signed_request using FB app secret set in FB_APP_SECRET
// - Responds with JSON { url, confirmation_code } pointing to the deletion instructions page

function base64UrlDecode(str: string) {
  // base64url -> base64
  str = str.replace(/-/g, '+').replace(/_/g, '/')
  while (str.length % 4) str += '='
  return Buffer.from(str, 'base64').toString('utf8')
}

export async function POST(req: Request) {
  const contentType = req.headers.get('content-type') || ''
  const bodyText = await req.text()

  let signedRequest = ''
  try {
    if (contentType.includes('application/x-www-form-urlencoded')) {
      const params = new URLSearchParams(bodyText)
      signedRequest = params.get('signed_request') || ''
    } else {
      const json = JSON.parse(bodyText || '{}')
      signedRequest = json.signed_request || ''
    }
  } catch (err) {
    return NextResponse.json({ error: 'invalid request body' }, { status: 400 })
  }

  if (!signedRequest) {
    return NextResponse.json({ error: 'missing signed_request' }, { status: 400 })
  }

  const [encodedSig, encodedPayload] = signedRequest.split('.')
  if (!encodedSig || !encodedPayload) {
    return NextResponse.json({ error: 'invalid signed_request format' }, { status: 400 })
  }

  let payload: any
  try {
    payload = JSON.parse(base64UrlDecode(encodedPayload))
  } catch (err) {
    return NextResponse.json({ error: 'invalid payload' }, { status: 400 })
  }

  // Optional signature verification. Set FB_APP_SECRET in your deployment env to enable.
  const fbAppSecret = process.env.FB_APP_SECRET
  if (fbAppSecret) {
    const expectedSig = crypto
      .createHmac('sha256', fbAppSecret)
      .update(encodedPayload)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '')

    if (expectedSig !== encodedSig) {
      return NextResponse.json({ error: 'invalid signature' }, { status: 400 })
    }
  }

  // At minimum, respond with a URL to your deletion instructions and a confirmation code
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_VERCEL_URL || ''
  const deletionUrl = appUrl ? `${appUrl.replace(/\/$/, '')}/privacy/deletion` : 'https://mjc-travels-git-connnection-fixes-mctrove.vercel.app/privacy/deletion'

  const confirmation_code = crypto.randomUUID()

  // You may optionally store the confirmation_code and payload.user_id in a database
  // to track deletion requests and perform automated deletion. This implementation
  // only returns the required JSON so Facebook can redirect users to the deletion page.

  return NextResponse.json({ url: deletionUrl, confirmation_code })
}
