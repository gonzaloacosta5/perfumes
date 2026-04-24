package com.gonzalo.perfume.ms_usuarios.controller;

import com.gonzalo.perfume.ms_usuarios.entity.User;
import com.gonzalo.perfume.ms_usuarios.service.UserService;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {
    // Inyección de dependencias
    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    // Registro de usuario
    @PostMapping("/register")
    public ResponseEntity<Object> register(@RequestBody User user) {
        // Validación de Email (Regex)
        String emailRegex = "^[A-Za-z0-9+_.-]+@(.+)$";
        if (user.getEmail() == null || !user.getEmail().matches(emailRegex)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                 .body(Map.of("error", "El formato del correo electrónico es inválido."));
        }

        // Validación de seguridad de contraseña
        String passwordRegex = "^(?=.*[A-Za-z])(?=.*\\d).{8,}$";
        if (user.getPassword() == null || !user.getPassword().matches(passwordRegex)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                 .body(Map.of("error", "La contraseña debe tener al menos 8 caracteres, incluyendo letras y números."));
        }

        try {
            User savedUser = userService.registerUser(user);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                                 .body(Map.of("error", "El correo electrónico ya se encuentra registrado."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                 .body(Map.of("error", "Error interno al procesar el registro."));
        }
    }

    // Login de usuario
    @PostMapping("/login")
    public ResponseEntity<Object> login(@RequestBody LoginRequest credentials) {
        if (credentials.getEmail() == null || credentials.getPassword() == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                 .body(Map.of("error", "El correo y la contraseña son obligatorios"));
        }

        Optional<User> user = userService.loginUser(credentials.getEmail().toLowerCase().trim(), credentials.getPassword());
        
        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                 .body(Map.of("error", "Credenciales incorrectas"));
        }
    }

    public static class LoginRequest {
        private String email;
        private String password;

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }

        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}