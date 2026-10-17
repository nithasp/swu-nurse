export interface DashboardResearchPercentFilters {
   yearType: string;
   year: number;
   numberOfYears: string;
}

export interface DashboardResearchYearFilters {
   yearType: string;
   year: number;
   numberOfYear: string;
}

export interface DashboardResearchAgencyFilters extends DashboardResearchYearFilters {
   researches: any[];
}

export interface DashboardResearchLeaderFilters extends DashboardResearchAgencyFilters {
   agency: string;
   leader: any[];
}
