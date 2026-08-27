package edu.cit.mhalia.activity1.controller;

import edu.cit.mhalia.activity1.model.ServiceRequest;
import edu.cit.mhalia.activity1.repository.ServiceRequestRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/requests")
public class ServiceRequestController {

    private final ServiceRequestRepository serviceRequestRepository;

    public ServiceRequestController(ServiceRequestRepository serviceRequestRepository) {
        this.serviceRequestRepository = serviceRequestRepository;
    }

    private String getAuthenticatedUsername(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        return authentication.getName();
    }

    @PostMapping
    public ResponseEntity<?> createRequest(@RequestBody ServiceRequest request, Authentication authentication) {
        String username = getAuthenticatedUsername(authentication);
        if (username == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        if (request.getTitle() == null || request.getTitle().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Title is required");
        }
        if (request.getCategory() == null || request.getCategory().trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Category is required");
        }

        request.setCreatedBy(username);
        ServiceRequest savedRequest = serviceRequestRepository.save(request);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedRequest);
    }

    @GetMapping
    public ResponseEntity<?> getOwnRequests(Authentication authentication) {
        String username = getAuthenticatedUsername(authentication);
        if (username == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        List<ServiceRequest> requests = serviceRequestRepository.findByCreatedBy(username);
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getRequestById(@PathVariable Long id, Authentication authentication) {
        String username = getAuthenticatedUsername(authentication);
        if (username == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Optional<ServiceRequest> requestOpt = serviceRequestRepository.findById(id);
        if (requestOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Service request not found");
        }

        ServiceRequest request = requestOpt.get();

        if (!request.getCreatedBy().equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: You do not own this service request.");
        }

        return ResponseEntity.ok(request);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateRequest(@PathVariable Long id,
                                           @RequestBody ServiceRequest updatedData,
                                           Authentication authentication) {
        String username = getAuthenticatedUsername(authentication);
        if (username == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Optional<ServiceRequest> requestOpt = serviceRequestRepository.findById(id);
        if (requestOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Service request not found");
        }

        ServiceRequest existingRequest = requestOpt.get();

        if (!existingRequest.getCreatedBy().equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: You cannot modify another user's service request.");
        }

        if (updatedData.getTitle() != null && !updatedData.getTitle().trim().isEmpty()) {
            existingRequest.setTitle(updatedData.getTitle());
        }
        if (updatedData.getDescription() != null) {
            existingRequest.setDescription(updatedData.getDescription());
        }
        if (updatedData.getCategory() != null && !updatedData.getCategory().trim().isEmpty()) {
            existingRequest.setCategory(updatedData.getCategory());
        }

        ServiceRequest saved = serviceRequestRepository.save(existingRequest);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRequest(@PathVariable Long id, Authentication authentication) {
        String username = getAuthenticatedUsername(authentication);
        if (username == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        Optional<ServiceRequest> requestOpt = serviceRequestRepository.findById(id);
        if (requestOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Service request not found");
        }

        ServiceRequest existingRequest = requestOpt.get();

        if (!existingRequest.getCreatedBy().equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: You cannot delete another user's service request.");
        }

        serviceRequestRepository.delete(existingRequest);
        return ResponseEntity.ok("Service request #" + id + " deleted successfully.");
    }
}
