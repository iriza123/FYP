package com.example.lablinkBackend.config;

import com.example.lablinkBackend.model.User;
import com.example.lablinkBackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds the default SYSTEM_ADMIN account on first startup.
 * Credentials: admin@lablink.com / Admin@1234
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmail("admin@lablink.com")) {
            User admin = new User();
            admin.setEmail("admin@lablink.com");
            admin.setPassword(passwordEncoder.encode("Admin@1234"));
            admin.setFirstName("Admin");
            admin.setLastName("LabLink");
            admin.setPhoneNumber("+250700000001");
            admin.setRole(User.Role.SYSTEM_ADMIN);
            admin.setIsActive(true);
            admin.setIsVerified(true);
            userRepository.save(admin);
            log.info("Default admin account created: admin@lablink.com");
        } else {
            log.info("Admin account already exists, skipping seed.");
        }
    }
}
