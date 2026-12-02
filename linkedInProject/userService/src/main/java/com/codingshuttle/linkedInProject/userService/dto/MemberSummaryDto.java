package com.codingshuttle.linkedInProject.userService.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MemberSummaryDto {
    private Long id;
    private Long userId;
    private String name;
}

