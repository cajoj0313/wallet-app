package com.mypocket.tag.controller;

import com.mypocket.common.response.ApiResponse;
import com.mypocket.common.response.ResponseUtils;
import com.mypocket.common.security.UserContextHolder;
import com.mypocket.tag.dto.SaveTagRequest;
import com.mypocket.tag.service.TagService;
import com.mypocket.tag.vo.TagVO;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/tags")
@RequiredArgsConstructor
public class TagController {

    private final TagService tagService;

    @GetMapping
    public ApiResponse<List<TagVO>> list() {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(tagService.listByUserId(userId));
    }

    @PostMapping
    public ApiResponse<Map<String, Long>> create(@Valid @RequestBody SaveTagRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(Map.of("id", tagService.create(userId, request)));
    }

    @PutMapping("/{id}")
    public ApiResponse<Object> update(@PathVariable Long id, @Valid @RequestBody SaveTagRequest request) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        tagService.update(userId, id, request);
        return ResponseUtils.success();
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Boolean> delete(@PathVariable Long id) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        tagService.delete(userId, id);
        return ResponseUtils.success(Boolean.TRUE);
    }
}
