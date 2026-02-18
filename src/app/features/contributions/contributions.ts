import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { BehaviorSubject, catchError, combineLatest, map, Observable, of, shareReplay, startWith } from 'rxjs';
import { NgxEchartsDirective } from 'ngx-echarts';
import * as echarts from 'echarts/core';
import { EChartsCoreOption } from 'echarts/core';
import { HeatmapChart } from 'echarts/charts';
import { GridComponent, TooltipComponent, VisualMapComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { GitHubService } from '../../services/github.service';
import { ContributionCalendarDay } from '../../core/models/github-contribution.model';
import { UserService } from '../../core/services/user.service';

echarts.use([HeatmapChart, GridComponent, TooltipComponent, VisualMapComponent, CanvasRenderer]);

type HeatmapDataPoint = [number | string, number | string, number, string];

interface ContributionsViewModel {
  loading: boolean;
  error: string | null;
  years: number[];
  selectedYear: number;
  totalContributions: number;
  chartOption: EChartsCoreOption;
}

@Component({
  selector: 'app-contributions',
  imports: [NgxEchartsDirective, AsyncPipe],
  templateUrl: './contributions.html',
  styleUrl: './contributions.scss',
})
export class Contributions {
  private readonly userService = inject(UserService);
  private readonly githubService = inject(GitHubService);
  private readonly username = this.userService.getUsername();
  private readonly selectedYearSubject = new BehaviorSubject<number | null>(null);

  private readonly contributions$ = this.githubService.getContributions(this.username).pipe(
    shareReplay(1)
  );

  protected readonly vm$: Observable<ContributionsViewModel> = combineLatest([
    this.contributions$,
    this.selectedYearSubject
  ]).pipe(
    map(([contributions, selectedYear]) => this.toViewModel(contributions, selectedYear)),
    startWith({
      loading: true,
      error: null,
      years: [],
      selectedYear: new Date().getFullYear(),
      totalContributions: 0,
      chartOption: this.createEmptyChartOption()
    }),
    catchError((error) => {
      const message = error instanceof Error ? error.message : 'Unable to load contribution calendar.';
      return of({
        loading: false,
        error: message,
        years: [],
        selectedYear: new Date().getFullYear(),
        totalContributions: 0,
        chartOption: this.createEmptyChartOption()
      });
    })
  );

  protected selectYear(year: number): void {
    this.selectedYearSubject.next(year);
  }

  private toViewModel(contributions: ContributionCalendarDay[], selectedYear: number | null): ContributionsViewModel {
    if (contributions.length === 0) {
      return {
        loading: false,
        error: null,
        years: [],
        selectedYear: new Date().getFullYear(),
        totalContributions: 0,
        chartOption: this.createEmptyChartOption()
      };
    }

    const years = Array.from(new Set(
      contributions.map((entry) => new Date(entry.date).getFullYear())
    )).sort((left, right) => right - left);

    const activeYear = selectedYear && years.includes(selectedYear) ? selectedYear : years[0];

    const yearContributions = contributions
      .filter((entry) => new Date(entry.date).getFullYear() === activeYear)
      .sort((left, right) => left.date.localeCompare(right.date));

    if (yearContributions.length === 0) {
      return {
        loading: false,
        error: null,
        years,
        selectedYear: activeYear,
        totalContributions: 0,
        chartOption: this.createEmptyChartOption()
      };
    }

    const firstDate = new Date(yearContributions[0].date);
    const firstDayOffset = firstDate.getDay();
    const weekCount = Math.floor((firstDayOffset + yearContributions.length - 1) / 7) + 1;
    const weeks = Array.from({ length: weekCount }, (_, index) => `w${index}`);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthLabels = new Map<string, string>();

    yearContributions.forEach((entry, index) => {
      const currentDate = new Date(entry.date);
      const position = firstDayOffset + index;
      const weekIndex = Math.floor(position / 7);
      const weekKey = `w${weekIndex}`;

      if (currentDate.getDate() <= 7 && !monthLabels.has(weekKey)) {
        monthLabels.set(
          weekKey,
          currentDate.toLocaleString('en-US', {
            month: 'short'
          })
        );
      }
    });

    const heatmapData: HeatmapDataPoint[] = yearContributions.map((entry, index) => {
      const position = firstDayOffset + index;
      const weekIndex = Math.floor(position / 7);
      const dayIndex = position % 7;
      // Ensure weekIndex is within bounds
      if (weekIndex >= weeks.length) {
        return null;
      }
      // Use numeric indices for better compatibility with ECharts heatmap
      return [weekIndex, dayIndex, entry.count, entry.date];
    }).filter((item): item is HeatmapDataPoint => item !== null);

    const maxContributions = Math.max(...yearContributions.map((entry) => entry.count), 1);
    const totalContributions = yearContributions.reduce((sum, day) => sum + day.count, 0);

    return {
      loading: false,
      error: null,
      years,
      selectedYear: activeYear,
      totalContributions,
      chartOption: {
        animation: false,
        tooltip: {
          position: 'top',
          formatter: (params: { data: HeatmapDataPoint }) => {
            const [, , count, date] = params.data;
            return `${date}: ${count} contributions`;
          }
        },
        grid: {
          top: 26,
          right: 8,
          bottom: 32,
          left: 44,
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: weeks,
          splitArea: { show: false },
          axisLabel: {
            show: true,
            color: '#656d76',
            fontSize: 11,
            margin: 10,
            formatter: (value: string) => monthLabels.get(value) ?? ''
          },
          axisTick: { show: false },
          axisLine: { show: false }
        },
        yAxis: {
          type: 'category',
          data: days,
          splitArea: { show: false },
          axisTick: { show: false },
          axisLine: { show: false },
          axisLabel: {
            color: '#656d76',
            fontSize: 11,
            formatter: (value: string) => (value === 'Mon' || value === 'Wed' || value === 'Fri' ? value : '')
          }
        },
        visualMap: {
          min: 0,
          max: maxContributions,
          orient: 'horizontal',
          left: 'center',
          bottom: 2,
          itemWidth: 12,
          itemHeight: 10,
          text: ['More', 'Less'],
          textStyle: {
            color: '#656d76',
            fontSize: 11
          },
          inRange: {
            color: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']
          },
          calculable: false,
          seriesIndex: 0,
          dimension: 2
        },
        series: [
          {
            type: 'heatmap',
            coordinateSystem: 'cartesian2d',
            xAxisIndex: 0,
            yAxisIndex: 0,
            data: heatmapData,
            label: {
              show: false
            },
            emphasis: {
              itemStyle: {
                borderColor: '#1f2328',
                borderWidth: 1
              }
            },
            itemStyle: {
              borderColor: '#ffffff',
              borderWidth: 1.5
            }
          }
        ]
      }
    };
  }

  private createEmptyChartOption(): EChartsCoreOption {
    return {
      animation: false,
      xAxis: { type: 'category', data: [] },
      yAxis: { type: 'category', data: [] },
      series: [{ type: 'heatmap', data: [] }]
    };
  }

}
