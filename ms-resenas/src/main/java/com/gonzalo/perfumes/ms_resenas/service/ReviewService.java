package com.gonzalo.perfumes.ms_resenas.service;

import com.gonzalo.perfumes.ms_resenas.entity.Review;
import com.gonzalo.perfumes.ms_resenas.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;

    public Review createReview(Review review) {
        return reviewRepository.save(review);
    }

    public List<Review> getReviewsByPerfumeId(UUID perfumeId) {
        return reviewRepository.findByPerfumeId(perfumeId);
    }
}
