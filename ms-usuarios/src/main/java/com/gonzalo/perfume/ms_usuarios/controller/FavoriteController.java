package com.gonzalo.perfume.ms_usuarios.controller;

import com.gonzalo.perfume.ms_usuarios.entity.Favorite;
import com.gonzalo.perfume.ms_usuarios.repository.FavoriteRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/favorites")
@CrossOrigin(origins = "http://localhost:5173", allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.DELETE, RequestMethod.OPTIONS})
public class FavoriteController {
    // Inyección de dependencias
    private final FavoriteRepository favoriteRepository;

    public FavoriteController(FavoriteRepository favoriteRepository) {
        this.favoriteRepository = favoriteRepository;
    }

    // Obtener favoritos de un usuario específico
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Favorite>> getUserFavorites(@PathVariable Long userId) {
        return ResponseEntity.ok(favoriteRepository.findByUserId(userId));
    }

    // Alternar favorito
    @PostMapping
    @Transactional
    public ResponseEntity<?> toggleFavorite(@RequestBody FavoriteRequest request) {
        boolean exists = favoriteRepository.existsByUserIdAndPerfumeId(request.getUserId(), request.getPerfumeId());
        
        if (exists) {
            favoriteRepository.deleteByUserIdAndPerfumeId(request.getUserId(), request.getPerfumeId());
            return ResponseEntity.ok(Map.of("message", "Favorito eliminado", "isFavorite", false));
        } else {
            Favorite favorite = new Favorite();
            favorite.setUserId(request.getUserId());
            favorite.setPerfumeId(request.getPerfumeId());
            favoriteRepository.save(favorite);
            return ResponseEntity.ok(Map.of("message", "Favorito guardado", "isFavorite", true));
        }
    }

    public static class FavoriteRequest {
        private Long userId;
        private UUID perfumeId;

        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public UUID getPerfumeId() { return perfumeId; }
        public void setPerfumeId(UUID perfumeId) { this.perfumeId = perfumeId; }
    }
}