package com.gonzalo.perfume.ms_usuarios.repository;

import com.gonzalo.perfume.ms_usuarios.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
}