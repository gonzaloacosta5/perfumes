package com.gonzalo.perfume.ms_usuarios.controller;

import com.gonzalo.perfume.ms_usuarios.entity.User;
import com.gonzalo.perfume.ms_usuarios.service.UserService;
import com.gonzalo.perfume.ms_usuarios.dto.UserUpdateDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/users")
@CrossOrigin(origins = "http://localhost:5173", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class UserController {
    // Inyección de dependencias
    private final UserService userService;

    // Constructor
    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Obtener usuario por ID
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        Optional<User> user = userService.findById(id);
        return user.map(ResponseEntity::ok)
                   .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Actualizar usuario
    @PutMapping("/{id}")
    public ResponseEntity<?> updateUserProfile(@PathVariable Long id, @RequestBody UserUpdateDTO updateData) {
        try {
            User userToUpdate = new User();
            userToUpdate.setName(updateData.getName());
            userToUpdate.setLastName(updateData.getLastName());
            userToUpdate.setPhone(updateData.getPhone());
            userToUpdate.setAddress(updateData.getAddress());
            
            Optional<User> updatedUser = userService.updateUser(id, userToUpdate);
            
            return updatedUser.<ResponseEntity<?>>map(ResponseEntity::ok)
                              .orElseGet(() -> ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "No se pudieron actualizar los datos: " + e.getMessage()));
        }
    }
}