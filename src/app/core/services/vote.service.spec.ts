import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { VoteService } from './vote.service';
import { Vote, VoteResult, VoterDetails, ApiResponse } from '../models/api.models';

describe('VoteService', () => {
  let service: VoteService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        VoteService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(VoteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should cast a vote via POST', () => {
    const mockVote: Vote = {
      id: 10,
      userId: 1,
      teamId: 2,
      teamName: 'Brazil',
      countryCode: 'BRA',
      flagUrl: '',
      isActive: true,
      votedAt: '2026-06-11T12:00:00Z'
    };
    const mockResponse: ApiResponse<Vote> = {
      success: true,
      message: 'Vote casted successfully',
      data: mockVote
    };

    service.castVote(2).subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(mockVote);
    });

    const req = httpMock.expectOne('/api/votes');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ teamId: 2 });
    req.flush(mockResponse);
  });

  it('should retrieve my vote via GET', () => {
    const mockVote: Vote = {
      id: 10,
      userId: 1,
      teamId: 2,
      teamName: 'Brazil',
      countryCode: 'BRA',
      flagUrl: '',
      isActive: true,
      votedAt: '2026-06-11T12:00:00Z'
    };
    const mockResponse: ApiResponse<Vote> = {
      success: true,
      message: 'Vote fetched',
      data: mockVote
    };

    service.getMyVote().subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(mockVote);
    });

    const req = httpMock.expectOne('/api/votes/my-vote');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should revoke a vote via POST', () => {
    const mockResponse: ApiResponse<boolean> = {
      success: true,
      message: 'Vote revoked successfully',
      data: true
    };

    service.revokeVote().subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toBe(true);
    });

    const req = httpMock.expectOne('/api/votes/revoke');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush(mockResponse);
  });

  it('should fetch results via GET', () => {
    const mockResults: VoteResult[] = [
      { teamId: 1, teamName: 'Argentina', countryCode: 'ARG', flagUrl: '', voteCount: 5, percentage: 50 },
      { teamId: 2, teamName: 'Brazil', countryCode: 'BRA', flagUrl: '', voteCount: 5, percentage: 50 }
    ];
    const mockResponse: ApiResponse<VoteResult[]> = {
      success: true,
      message: 'Results fetched',
      data: mockResults
    };

    service.getResults().subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(mockResults);
    });

    const req = httpMock.expectOne('/api/votes/results');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should fetch voter details via GET', () => {
    const mockVoters: VoterDetails[] = [
      { userId: 10, userName: 'John Doe', userEmail: 'john@example.com', hasVoted: true, votedTeamName: 'Brazil', votedAt: '2026-06-11T12:00:00Z' }
    ];
    const mockResponse: ApiResponse<VoterDetails[]> = {
      success: true,
      message: 'Voter details fetched',
      data: mockVoters
    };

    service.getVoterDetails().subscribe(res => {
      expect(res.success).toBe(true);
      expect(res.data).toEqual(mockVoters);
    });

    const req = httpMock.expectOne('/api/votes/voters');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });
});
