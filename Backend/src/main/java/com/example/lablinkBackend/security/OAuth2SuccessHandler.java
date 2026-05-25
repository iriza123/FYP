package com.example.lablinkBackend.security;

import com.example.lablinkBackend.model.Patient;
import com.example.lablinkBackend.model.User;
import com.example.lablinkBackend.repository.PatientRepository;
import com.example.lablinkBackend.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Handles successful Google OAuth2 login.
 * Creates a local user account if one doesn't exist, then issues a JWT
 * and redirects the browser to the frontend with the token in the URL.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    // Frontend URL to redirect to after successful OAuth2 login
    private static final String FRONTEND_REDIRECT = "http://localhost:3000/oauth2/callback";

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email     = oAuth2User.getAttribute("email");
        String firstName = oAuth2User.getAttribute("given_name");
        String lastName  = oAuth2User.getAttribute("family_name");

        if (email == null) {
            log.error("Google OAuth2: email attribute missing");
            response.sendRedirect(FRONTEND_REDIRECT + "?error=no_email");
            return;
        }

        // Find or create the user
        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmail(email);
            newUser.setPassword("OAUTH2_NO_PASSWORD");   // not used for OAuth2 users
            newUser.setFirstName(firstName != null ? firstName : "Google");
            newUser.setLastName(lastName != null ? lastName : "User");
            newUser.setPhoneNumber(null);
            newUser.setRole(User.Role.PATIENT);
            newUser.setIsActive(true);
            newUser.setIsVerified(true);                 // Google already verified the email
            User saved = userRepository.save(newUser);

            // Create patient record
            Patient patient = new Patient();
            patient.setUser(saved);
            patient.setPatientNumber("PAT" + System.currentTimeMillis());
            patientRepository.save(patient);

            log.info("New user created via Google OAuth2: {}", email);
            return saved;
        });

        // Generate JWT
        UserDetails userDetails = userDetailsService.loadUserByUsername(email);
        String token        = jwtUtil.generateToken(userDetails);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);

        // Redirect to frontend with token
        String redirectUrl = String.format(
            "%s?token=%s&refreshToken=%s&userId=%d&email=%s&role=%s&firstName=%s&lastName=%s",
            FRONTEND_REDIRECT,
            token,
            refreshToken,
            user.getId(),
            user.getEmail(),
            user.getRole().name(),
            user.getFirstName(),
            user.getLastName()
        );

        response.sendRedirect(redirectUrl);
    }
}
