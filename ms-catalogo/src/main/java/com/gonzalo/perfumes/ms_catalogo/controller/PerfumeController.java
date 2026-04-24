package com.gonzalo.perfumes.ms_catalogo.controller;

import com.gonzalo.perfumes.ms_catalogo.entity.Perfume;
import com.gonzalo.perfumes.ms_catalogo.service.PerfumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/perfumes")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class PerfumeController {
    // Inyección de dependencias
    private final PerfumeService perfumeService;

    // Obtener listado de perfumes
    @GetMapping
    public ResponseEntity<List<Perfume>> getAllPerfumes() {
        return ResponseEntity.ok(perfumeService.getAllPerfumes());
    }

    // Obtener perfume por ID
    @GetMapping("/{id}")
    public ResponseEntity<Perfume> getPerfumeById(@PathVariable UUID id) {
        return perfumeService.getPerfumeById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Crear perfume
    @PostMapping
    public ResponseEntity<Perfume> createPerfume(@RequestBody Perfume perfume) {
        Perfume createdPerfume = perfumeService.createPerfume(perfume);
        return new ResponseEntity<>(createdPerfume, HttpStatus.CREATED);
    }
}