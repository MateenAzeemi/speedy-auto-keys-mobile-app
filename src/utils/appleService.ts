import appleAuth, {
    AppleButton,
    AppleAuthRequestOperation,
    AppleAuthRequestScope,
    AppleAuthCredentialState,
  } from '@invertase/react-native-apple-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

  const decodeJwtEmail = (jwtToken: string | null): string | null => {
    try {
      if (!jwtToken) return null;
      const base64Url = jwtToken.split('.')[1];
      if (!base64Url) return null;
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
      const atobPoly = (input: string): string | null => {
        let str = String(input).replace(/=+$/, '');
        let output = '';
        if (str.length % 4 === 1) return null;
        for (
          let bc = 0, bs: number | undefined, buffer: string, i = 0;
          (buffer = str.charAt(i++));
          ~buffer && ((bs = bc % 4 ? (bs || 0) * 64 + chars.indexOf(buffer) : chars.indexOf(buffer)), bc++ % 4)
            ? (output += String.fromCharCode(255 & ((bs || 0) >> ((-2 * bc) & 6))))
            : 0
        ) {
          const bufferIndex = chars.indexOf(buffer);
          if (bufferIndex !== -1) {
            buffer = bufferIndex.toString();
          }
        }
        return output;
      };

      const binary = (globalThis.atob ? globalThis.atob : atobPoly)(base64);
      if (!binary) return null;
      const jsonPayload = decodeURIComponent(
        Array.prototype.map
          .call(binary, (c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      const parsed = JSON.parse(jsonPayload);
      return parsed?.email || null;
    } catch (e) {
      return null;
    }
  };

  const AppleAuthService = async () => {
    try {
      if (!appleAuth.isSupported) {
        console.log('Apple Sign-In not supported on this device');
        Alert.alert(
          'Not supported',
          'Sign in with Apple requires iOS 13+ on a real device, or an iOS 13+ simulator signed in to an Apple ID.'
        );
        return {
          success: false,
          error: 'Apple Sign-In not supported on this device'
        };
      }

      console.log('Starting Apple Login');
      const response = await appleAuth.performRequest({
        requestedOperation: AppleAuthRequestOperation.LOGIN,
        requestedScopes: [AppleAuthRequestScope.EMAIL, AppleAuthRequestScope.FULL_NAME],
      });

      console.log('Apple auth response:', response);
      console.log('Full name from Apple:', response?.fullName);
      
      // Extract email and full name
      const emailFromResponse = response?.email ?? null;
      const emailFromToken = decodeJwtEmail(response?.identityToken);
      const email = emailFromResponse || emailFromToken;
      
      console.log('Email from response:', emailFromResponse);
      console.log('Email from token:', emailFromToken);
      console.log('Final email:', email);

      const extractFullName = (nameObj: any) => {
        if (!nameObj) return '';
        const given = nameObj.givenName?.trim() ?? '';
        const middle = nameObj.middleName?.trim() ?? '';
        const family = nameObj.familyName?.trim() ?? '';
        const nick = nameObj.nickname?.trim() ?? '';
        const parts = [given, middle, family].filter(Boolean);
        const primary = parts.join(' ').trim();
        if (primary.length > 0) return primary;
        if (nick.length > 0) return nick;
        return '';
      };

      const titleCase = (s: string) =>
        s
          .toLowerCase()
          .split(/\s+|[_\-.]+/)
          .filter(Boolean)
          .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');

      let fullName = extractFullName(response?.fullName);
      console.log('Extracted full name:', fullName);

      // If Apple did not return a name (common on subsequent logins), try cache by Apple user id
      const appleUserId = response?.user;
      if (!fullName && appleUserId) {
        const cached = await AsyncStorage.getItem(`apple_full_name_${appleUserId}`);
        console.log('Cached name for user:', cached);
        if (cached) fullName = cached;
      }

      // If still empty, derive from email local part (but not for private relay emails)
      if (!fullName && email) {
        const isPrivateRelay = email.includes('@privaterelay.appleid.com');
        if (!isPrivateRelay) {
          const local = email.split('@')[0] || '';
          const derived = titleCase(local.replace(/\.+/g, ' ').replace(/[_-]+/g, ' '));
          console.log('Derived name from email:', derived);
          if (derived.length > 0) fullName = derived;
        } else {
          console.log('Skipping name derivation for private relay email');
          fullName = 'Apple User'; // Use a generic name for private relay emails
        }
      }

      // Persist name for future logins if we have it and an Apple user id
      if (fullName && appleUserId) {
        try {
          await AsyncStorage.setItem(`apple_full_name_${appleUserId}`, fullName);
          console.log('Saved name to cache:', fullName);
        } catch (error) {
          console.log('Error saving name to cache:', error);
        }
      }
      
      console.log('Final full name:', fullName);

      // If we still don't have a name, use a generic one
      if (!fullName) {
        fullName = 'Apple User';
        console.log('Using generic name:', fullName);
      }

      if (!email) {
        console.log('Unable to retrieve email from Apple credential');
        Alert.alert('Apple Sign-In', 'Unable to retrieve your email from Apple. Please ensure "Share My Email" is enabled for this app.');
        return {
          success: false,
          error: 'Unable to retrieve email from Apple credential'
        };
      }

      // get current authentication state for user
      // /!\ This method must be tested on a real device. On the iOS simulator it always throws an error.
      const credentialState = await appleAuth.getCredentialStateForUser(response.user);
    
      // use credentialState response to ensure the user is authenticated
      if (credentialState === AppleAuthCredentialState.AUTHORIZED) {
        // user is authenticated
        return {
          success: true,
          user: {
            id: response.user,
            email: email,
            fullName: fullName,
            identityToken: response.identityToken,
          },
          credentialState
        };
      } else {
        return {
          success: false,
          error: 'User not authorized',
          credentialState
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Apple authentication failed',
      };
    }
  };
  
  export default AppleAuthService;
  