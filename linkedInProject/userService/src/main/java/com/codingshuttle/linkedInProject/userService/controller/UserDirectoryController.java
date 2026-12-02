package com.codingshuttle.linkedInProject.userService.controller;

import com.codingshuttle.linkedInProject.userService.dto.MemberSummaryDto;
import com.codingshuttle.linkedInProject.userService.service.UserDirectoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/core")
@RequiredArgsConstructor
public class UserDirectoryController {

    private final UserDirectoryService userDirectoryService;

    @GetMapping("/search")
    public ResponseEntity<List<MemberSummaryDto>> searchMembers(
            @RequestParam(value = "q", required = false, defaultValue = "") String query) {
        return ResponseEntity.ok(userDirectoryService.searchMembers(query));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<MemberSummaryDto> getMemberById(@PathVariable Long userId) {
        return ResponseEntity.ok(userDirectoryService.getMemberById(userId));
    }
}

