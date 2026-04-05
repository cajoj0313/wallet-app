package com.mypocket.statistics.controller;

import com.mypocket.common.response.ApiResponse;
import com.mypocket.common.response.ResponseUtils;
import com.mypocket.common.security.UserContextHolder;
import com.mypocket.statistics.service.StatisticsService;
import com.mypocket.statistics.vo.CategoryRankingVO;
import com.mypocket.statistics.vo.DashboardStatisticsVO;
import com.mypocket.statistics.vo.TrendPointVO;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/statistics")
@RequiredArgsConstructor
public class StatisticsController {

    private final StatisticsService statisticsService;

    @GetMapping("/dashboard")
    public ApiResponse<DashboardStatisticsVO> dashboard(@RequestParam Long ledgerId, @RequestParam String month) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(statisticsService.dashboard(userId, ledgerId, month));
    }

    @GetMapping("/trend")
    public ApiResponse<List<TrendPointVO>> trend(
        @RequestParam Long ledgerId,
        @RequestParam String type,
        @RequestParam String granularity,
        @RequestParam String range
    ) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(statisticsService.trend(userId, ledgerId, type, granularity, range));
    }

    @GetMapping("/category-ranking")
    public ApiResponse<List<CategoryRankingVO>> categoryRanking(
        @RequestParam Long ledgerId,
        @RequestParam String type,
        @RequestParam String granularity,
        @RequestParam String range
    ) {
        Long userId = UserContextHolder.getCurrentUser().getUserId();
        return ResponseUtils.success(statisticsService.categoryRanking(userId, ledgerId, type, granularity, range));
    }
}
