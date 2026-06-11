import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ResultsComponent } from './results.component';
import { AuthService } from '../../core/services/auth.service';
import { VoteService } from '../../core/services/vote.service';
import { SettingService } from '../../core/services/setting.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { signal } from '@angular/core';

describe('ResultsComponent', () => {
  let component: ResultsComponent;
  let fixture: ComponentFixture<ResultsComponent>;
  let mockAuthService: any;
  let mockVoteService: any;
  let mockSettingService: any;
  let mockSnackBar: any;

  const sampleResults = [
    { teamId: 1, teamName: 'Argentina', countryCode: 'ARG', flagUrl: '', voteCount: 10, percentage: 66.7 },
    { teamId: 2, teamName: 'Brazil', countryCode: 'BRA', flagUrl: '', voteCount: 5, percentage: 33.3 }
  ];
  const sampleSettings = { id: 1, isVotingEnabled: true, isResultPublished: true };
  const sampleVote = { id: 10, userId: 5, teamId: 1 };

  beforeEach(async () => {
    mockAuthService = {
      isAdmin: () => false
    };
    mockVoteService = {
      getResults: vi.fn().mockReturnValue(of({ success: true, data: sampleResults })),
      getMyVote: vi.fn().mockReturnValue(of({ success: true, data: sampleVote }))
    };
    mockSettingService = {
      getSettings: vi.fn().mockReturnValue(of({ success: true, data: sampleSettings }))
    };
    mockSnackBar = {
      open: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ResultsComponent, NoopAnimationsModule],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: mockAuthService },
        { provide: VoteService, useValue: mockVoteService },
        { provide: SettingService, useValue: mockSettingService },
        { provide: MatSnackBar, useValue: mockSnackBar }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ResultsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should load settings and results if results are published', () => {
    fixture.detectChanges();
    expect(mockSettingService.getSettings).toHaveBeenCalled();
    expect(mockVoteService.getResults).toHaveBeenCalled();
    expect(mockVoteService.getMyVote).toHaveBeenCalled();
    expect(component.results()).toEqual(sampleResults);
    expect(component.sumVotes()).toBe(15);
    expect(component.isLoading()).toBe(false);
  });

  it('should not load results if not published and user is not admin', () => {
    mockSettingService.getSettings.mockReturnValue(of({
      success: true,
      data: { id: 1, isVotingEnabled: true, isResultPublished: false }
    }));
    mockVoteService.getResults.mockClear();

    fixture.detectChanges();

    expect(mockSettingService.getSettings).toHaveBeenCalled();
    expect(mockVoteService.getResults).not.toHaveBeenCalled();
    expect(component.isResultsVisible()).toBe(false);
  });

  it('should load results if not published but user is admin (live preview)', () => {
    mockSettingService.getSettings.mockReturnValue(of({
      success: true,
      data: { id: 1, isVotingEnabled: true, isResultPublished: false }
    }));
    mockAuthService.isAdmin = () => true;

    fixture.detectChanges();

    expect(mockSettingService.getSettings).toHaveBeenCalled();
    expect(mockVoteService.getResults).toHaveBeenCalled();
    expect(component.isResultsVisible()).toBe(true);
  });
});
