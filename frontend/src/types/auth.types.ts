/**
 * Matches userService SignupRequestDto
 */
export interface SignupRequestDto {
  name: string;
  email: string;
  password: string;
}

/**
 * Matches userService LoginRequestDto
 */
export interface LoginRequestDto {
  email: string;
  password: string;
}

/**
 * Matches userService UserDto
 */
export interface UserDto {
  id: number;
  name: string;
  email: string;
}

/**
 * Decoded claims from userService JwtService.generateAccessToken(User)
 * subject -> userId string, claim("email"), iat, exp
 */
export interface JwtClaims {
  sub: string;
  email: string;
  iat: number;
  exp: number;
}

export interface AuthUser {
  id: number;
  email: string;
  name: string | null;
  tokenIssuedAt: number | null;
  tokenExpiresAt: number | null;
}

