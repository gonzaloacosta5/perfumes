package com.gonzalo.perfume.ms_usuarios.repository;

import com.gonzalo.perfume.ms_usuarios.entity.Favorite;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {
    List<Favorite> findByUserId(Long userId);
    boolean existsByUserIdAndPerfumeId(Long userId, UUID perfumeId);
    void deleteByUserIdAndPerfumeId(Long userId, UUID perfumeId);
}