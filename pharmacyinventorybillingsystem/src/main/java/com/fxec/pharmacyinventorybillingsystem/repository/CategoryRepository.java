package com.fxec.pharmacyinventorybillingsystem.repository;

import com.fxec.pharmacyinventorybillingsystem.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    boolean existsByName(String name);
}
