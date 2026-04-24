package com.gonzalo.perfumes.ms_catalogo.service;
import com.gonzalo.perfumes.ms_catalogo.entity.Perfume;
import com.gonzalo.perfumes.ms_catalogo.repository.PerfumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PerfumeService {

    private final PerfumeRepository perfumeRepository;

    public List<Perfume> getAllPerfumes() {
        return perfumeRepository.findAll();
    }

    public Optional<Perfume> getPerfumeById(UUID id) {
        return perfumeRepository.findById(id);
    }

    public Perfume createPerfume(Perfume perfume) {
        return perfumeRepository.save(perfume);
    }
}