
package com.urbanbite.backend.repository;

import com.urbanbite.backend.entity.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    // Existing methods
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    // Customer Management
    List<User> findByRoleIgnoreCaseOrderByCreatedAtDesc(String role);
}
