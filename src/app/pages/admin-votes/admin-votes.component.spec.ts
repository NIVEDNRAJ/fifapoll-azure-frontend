import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AdminVotesComponent } from './admin-votes.component';
import { VoteService } from '../../core/services/vote.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { signal } from '@angular/core';

describe('AdminVotesComponent', () => {
  let component: AdminVotesComponent;
  let fixture: ComponentFixture<AdminVotesComponent>;
  let mockVoteService: any;
  let mockSnackBar: any;

  const sampleVoters = [
    { userId: 1, userName: 'John Doe', userEmail: 'john@example.com', hasVoted: true, votedTeamName: 'Brazil', votedAt: new Date() },
    { userId: 2, userName: 'Alice Smith', userEmail: 'alice@example.com', hasVoted: false, votedTeamName: '', votedAt: null }
  ];

  beforeEach(async () => {
    mockVoteService = {
      getVoterDetails: vi.fn().mockReturnValue(of({ success: true, data: sampleVoters }))
    };
    mockSnackBar = {
      open: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [AdminVotesComponent, NoopAnimationsModule],
      providers: [
        { provide: VoteService, useValue: mockVoteService },
        { provide: MatSnackBar, useValue: mockSnackBar }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminVotesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load voter audit logs on init', () => {
    expect(mockVoteService.getVoterDetails).toHaveBeenCalled();
    expect(component.voters()).toEqual(sampleVoters);
    expect(component.isLoading()).toBe(false);
  });

  it('should filter voters based on search query', () => {
    // Search by username
    component.searchQuery.set('John');
    fixture.detectChanges();
    expect(component.filteredVoters().length).toBe(1);
    expect(component.filteredVoters()[0].userName).toBe('John Doe');

    // Search by email
    component.searchQuery.set('alice@example.com');
    fixture.detectChanges();
    expect(component.filteredVoters().length).toBe(1);
    expect(component.filteredVoters()[0].userName).toBe('Alice Smith');

    // Search by status
    component.searchQuery.set('not voted');
    fixture.detectChanges();
    expect(component.filteredVoters().length).toBe(1);
    expect(component.filteredVoters()[0].userName).toBe('Alice Smith');
  });

  it('should handle search input event', () => {
    const inputEvent = { target: { value: 'Brazil' } } as unknown as Event;
    component.onSearch(inputEvent);
    expect(component.searchQuery()).toBe('Brazil');
  });

  // Security input check
  it('should safely bind and handle malicious search values without executing them', () => {
    const malicious = '<img src=x onerror=alert(1)>';
    const inputEvent = { target: { value: malicious } } as unknown as Event;
    component.onSearch(inputEvent);

    expect(component.searchQuery()).toBe(malicious);
    expect(component.filteredVoters().length).toBe(0);
  });
});
