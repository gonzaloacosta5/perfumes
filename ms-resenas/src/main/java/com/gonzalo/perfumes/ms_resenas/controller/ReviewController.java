package com.gonzalo.perfumes.ms_resenas.controller;

import com.gonzalo.perfumes.ms_resenas.entity.Review;
import com.gonzalo.perfumes.ms_resenas.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ReviewController {

    private final ReviewService reviewService;

    // Crear reseña
    @PostMapping
    public ResponseEntity<Review> createReview(@RequestBody Review review) {
        Review createdReview = reviewService.createReview(review);
        return new ResponseEntity<>(createdReview, HttpStatus.CREATED);
    }

    // Obtener todas las reseñas de un perfume específico
    @GetMapping("/perfume/{perfumeId}")
    public ResponseEntity<List<Review>> getReviewsByPerfumeId(@PathVariable UUID perfumeId) {
        return ResponseEntity.ok(reviewService.getReviewsByPerfumeId(perfumeId));
    }
}
