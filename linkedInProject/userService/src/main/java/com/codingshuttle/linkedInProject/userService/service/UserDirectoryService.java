package com.codingshuttle.linkedInProject.userService.service;

import com.codingshuttle.linkedInProject.userService.dto.MemberSummaryDto;
import com.codingshuttle.linkedInProject.userService.entity.User;
import com.codingshuttle.linkedInProject.userService.exception.ResourceNotFoundException;
import com.codingshuttle.linkedInProject.userService.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserDirectoryService {

    private final UserRepository userRepository;

    public List<MemberSummaryDto> searchMembers(String query) {
        String trimmed = query == null ? "" : query.trim();
        if (trimmed.isEmpty()) {
            return userRepository.findTop50ByOrderByIdAsc().stream()
                    .map(this::toSummary)
                    .toList();
        }

        Map<Long, MemberSummaryDto> results = new LinkedHashMap<>();

        try {
            long parsedId = Long.parseLong(trimmed);
            if (parsedId > 0) {
                userRepository.findById(parsedId)
                        .ifPresent(user -> results.put(user.getId(), toSummary(user)));
            }
        } catch (NumberFormatException ignored) {
            // Non-numeric queries match by name below.
        }

        for (User user : userRepository.findTop50ByNameContainingIgnoreCaseOrderByIdAsc(trimmed)) {
            results.putIfAbsent(user.getId(), toSummary(user));
        }

        return new ArrayList<>(results.values());
    }

    public MemberSummaryDto getMemberById(Long userId) {
        log.info("Fetching member summary for ID: {}", userId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + userId));
        return toSummary(user);
    }

    private MemberSummaryDto toSummary(User user) {
        return MemberSummaryDto.builder()
                .id(user.getId())
                .userId(user.getId())
                .name(user.getName())
                .build();
    }
}

