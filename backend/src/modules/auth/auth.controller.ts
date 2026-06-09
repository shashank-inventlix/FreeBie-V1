import { Request, Response } from 'express';
import { authService } from './auth.service';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import { ISessionInfo, IAuthenticatedRequest } from './auth.types';

/**
 * Parses client IP, User-Agent, and formats device details securely.
 */
const getSessionInfo = (req: Request): ISessionInfo => {
  const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';
  const userAgent = req.headers['user-agent'] || 'Unknown Agent';

  // Parse simple human readable device description from standard user agent string
  let deviceInfo = 'Desktop/Web';
  if (/mobile/i.test(userAgent)) deviceInfo = 'Mobile Device';
  else if (/tablet/i.test(userAgent)) deviceInfo = 'Tablet';
  else if (/postman/i.test(userAgent)) deviceInfo = 'Postman API Client';

  return {
    ipAddress,
    userAgent,
    deviceInfo,
  };
};

export class AuthController {
  signup = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, password } = req.body;
    const message = await authService.signup(name, email, password);

    res.status(201).json(new ApiResponse(201, null, message));
  });

  verifyEmail = asyncHandler(async (req: Request, res: Response) => {
    const { email, otp } = req.body;
    const sessionInfo = getSessionInfo(req);
    const data = await authService.verifyEmail(email, otp, sessionInfo);

    res.status(200).json(new ApiResponse(200, data, 'Email verified successfully.'));
  });

  resendOtp = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    const message = await authService.resendOtp(email);

    res.status(200).json(new ApiResponse(200, null, message));
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const sessionInfo = getSessionInfo(req);

    const data = await authService.login(email, password, sessionInfo);

    res.status(200).json(new ApiResponse(200, data, 'Logged in successfully.'));
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const sessionInfo = getSessionInfo(req);

    const tokens = await authService.refreshToken(refreshToken, sessionInfo);

    res.status(200).json(new ApiResponse(200, tokens, 'Tokens refreshed successfully.'));
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;
    const message = await authService.logout(refreshToken);

    res.status(200).json(new ApiResponse(200, null, message));
  });

  logoutAll = asyncHandler(async (req: IAuthenticatedRequest, res: Response) => {
    const userId = req.userId!;
    const message = await authService.logoutAll(userId);

    res.status(200).json(new ApiResponse(200, null, message));
  });

  forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    const message = await authService.forgotPassword(email);

    res.status(200).json(new ApiResponse(200, null, message));
  });

  verifyForgotPasswordOtp = asyncHandler(async (req: Request, res: Response) => {
    const { email, otp } = req.body;
    const resetToken = await authService.verifyForgotPasswordOtp(email, otp);

    res.status(200).json(new ApiResponse(200, { resetToken }, 'OTP verified. Reset token generated.'));
  });

  resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { resetToken, password } = req.body;
    const message = await authService.resetPassword(resetToken, password);

    res.status(200).json(new ApiResponse(200, null, message));
  });

  googleLogin = asyncHandler(async (req: Request, res: Response) => {
    const { idToken } = req.body;
    const sessionInfo = getSessionInfo(req);

    const data = await authService.googleLogin(idToken, sessionInfo);

    res.status(200).json(new ApiResponse(200, data, 'Logged in with Google successfully.'));
  });

  facebookLogin = asyncHandler(async (req: Request, res: Response) => {
    const { accessToken } = req.body;
    const sessionInfo = getSessionInfo(req);

    const data = await authService.facebookLogin(accessToken, sessionInfo);

    res.status(200).json(new ApiResponse(200, data, 'Logged in with Facebook successfully.'));
  });

  getOAuthConfig = asyncHandler(async (_req: Request, res: Response) => {
    const data = authService.getOAuthConfig();
    res.status(200).json(new ApiResponse(200, data, 'OAuth configuration retrieved successfully.'));
  });

  proxyCallback = (_req: Request, res: Response) => {
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Authentication Successful</title>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background-color: #f8f9fa; color: #333; text-align: center; padding: 20px;}
          .container { max-width: 400px; }
          .button { display: inline-block; margin-top: 20px; padding: 14px 28px; background-color: #007bff; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 18px; box-shadow: 0 4px 6px rgba(0,123,255,0.2); }
          .success-icon { font-size: 48px; margin-bottom: 10px; }
          .debug { font-size: 10px; color: #999; margin-top: 30px; word-break: break-all; text-align: left; background: #eee; padding: 10px; border-radius: 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="success-icon">✅</div>
          <h2 style="margin-top: 0;">Login Successful!</h2>
          <p id="message">Please tap the button below to return to the FreeBie app.</p>
          <a id="returnBtn" class="button" href="#">Open FreeBie App</a>
          <div id="debugBox" class="debug">Debugging Info...</div>
        </div>
        <script>
          (function() {
            const debugBox = document.getElementById('debugBox');
            function logDebug(msg) {
              debugBox.innerHTML += "<br/>" + msg;
            }
            
            try {
              logDebug("URL: " + window.location.href);
              const urlParams = new URLSearchParams(window.location.search);
              let stateStr = urlParams.get('state');
              
              if (!stateStr && window.location.hash) {
                const hashParams = new URLSearchParams(window.location.hash.substring(1));
                stateStr = hashParams.get('state');
              }
              
              logDebug("Raw stateStr: " + stateStr);

              if (stateStr) {
                let state;
                try {
                  state = JSON.parse(stateStr);
                } catch(e) {
                  state = JSON.parse(decodeURIComponent(stateStr));
                }
                
                logDebug("Parsed deepLink: " + (state ? state.deepLink : 'null'));

                if (state && state.deepLink) {
                  const baseLink = state.deepLink.endsWith('/') ? state.deepLink.slice(0, -1) : state.deepLink;
                  
                  let returnUrl = baseLink + '/';
                  if (window.location.hash) {
                    returnUrl += window.location.hash;
                  } else if (window.location.search) {
                    returnUrl += window.location.search;
                  }
                  
                  const btn = document.getElementById('returnBtn');
                  btn.href = returnUrl;
                  logDebug("Set btn.href = " + returnUrl);
                  
                  // Also add an onclick handler just in case href is ignored by Safari
                  btn.onclick = function(e) {
                     logDebug("Button clicked!");
                     window.location.href = returnUrl;
                  };
                  return;
                }
              }
              logDebug("State or deepLink missing.");
            } catch (e) {
              logDebug("Exception: " + e.message);
              console.error("Error parsing state", e);
            }
            
            // If it failed, show failure UI
            document.querySelector('.success-icon').innerText = '❌';
            document.querySelector('h2').innerText = 'Authentication Failed';
            document.querySelector('h2').style.color = 'red';
            document.getElementById('message').innerText = 'Could not read the return URL. See debug info below.';
            document.getElementById('returnBtn').style.display = 'none';
          })();
        </script>
      </body>
      </html>
    `);
  };
}

export const authController = new AuthController();
export default authController;
