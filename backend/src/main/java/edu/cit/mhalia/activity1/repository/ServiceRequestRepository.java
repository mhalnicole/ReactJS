package edu.cit.mhalia.activity1.repository;

import edu.cit.mhalia.activity1.model.ServiceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {

    List<ServiceRequest> findByCreatedBy(String createdBy);
}
