package com.cabapp.service;

import com.cabapp.config.JwtUtil;
import com.cabapp.entity.Driver;
import com.cabapp.entity.User;
import com.cabapp.repository.DriverRepository;
import com.cabapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final DriverRepository driverRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final EmailService emailService;

    public User register(String name, String email, String password, String phone, User.Role role) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered");
        }
        String token = UUID.randomUUID().toString();
        User user = User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode(password))
                .phone(phone)
                .role(role)
                .verificationToken(token)
                .emailVerified(false)
                .build();
        user = userRepository.save(user);

        // If driver, create driver profile
        if (role == User.Role.DRIVER) {
            Driver driver = Driver.builder()
                    .user(user)
                    .vehicleType("Sedan")
                    .available(false)
                    .currentLat(28.6139)
                    .currentLng(77.2090)
                    .build();
            driverRepository.save(driver);
        }

        emailService.sendVerificationEmail(email, name, token);
        return user;
    }

    public String login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new BadCredentialsException("Invalid credentials");
        }
        if (!user.isEmailVerified()) {
            // In dev mode, allow login without verification
            // throw new RuntimeException("Please verify your email first");
        }

        UserDetails userDetails = org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .authorities(List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole().name())))
                .build();

        return jwtUtil.generateToken(userDetails, user.getRole().name());
    }

    public boolean verifyEmail(String token) {
        return userRepository.findByVerificationToken(token).map(user -> {
            user.setEmailVerified(true);
            user.setVerificationToken(null);
            userRepository.save(user);
            return true;
        }).orElse(false);
    }

    public User getCurrentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
