import React, { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';
import nosmHslBanner from '@/assets/nosm-hsl-banner.png';
import { fetchJournalData, Journal, JournalData } from '../services/journalService';
import ResultsTable from './ResultsTable';
import { toast } from '@/hooks/use-toast';

// Helper function to normalize text for fuzzy search
const normalizeForSearch = (text: string): string => {
  return text
    .toLowerCase()
    .normalize('NFD') // Decompose accented characters
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritical marks
    .replace(/&/g, ' and ') // Normalize & to "and"
    .replace(/\band\b/g, ' and ') // Ensure "and" is surrounded by spaces
    .replace(/[^\w\s]/g, ' ') // Replace non-alphanumeric with spaces
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
};
const JournalSearchApp = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const {
    data,
    isLoading,
    error
  } = useQuery<JournalData>({
    queryKey: ['journals'],
    queryFn: fetchJournalData
  });
  const journals = data?.journals;
  const lastUpdated = data?.lastUpdated;
  useEffect(() => {
    if (error) {
      toast({
        title: "Error loading data",
        description: "Failed to fetch journal data. Please try again later.",
        variant: "destructive"
      });
    }
  }, [error]);
  const filteredJournals = useMemo(() => {
    if (!journals || !hasSearched) return [];
    let filtered = journals;

    // Apply search with special character normalization - search journal titles, ISSN, and eISSN
    if (searchTerm.trim()) {
      const normalizedSearchTerm = normalizeForSearch(searchTerm);
      filtered = filtered.filter(journal => {
        const normalizedTitle = normalizeForSearch(journal.title || '');
        const normalizedIssn = normalizeForSearch(journal.issn || '');
        const normalizedEIssn = normalizeForSearch(journal.e_issn || '');
        return normalizedTitle.includes(normalizedSearchTerm) || 
               normalizedIssn.includes(normalizedSearchTerm) || 
               normalizedEIssn.includes(normalizedSearchTerm);
      });
    }
    return filtered;
  }, [journals, searchTerm, hasSearched]);
  const handleSearch = () => {
    setHasSearched(true);
  };
  const clearSearch = () => {
    setSearchTerm('');
    setHasSearched(false);
  };
  const hasActiveSearch = searchTerm.trim();
  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center" role="status" aria-live="polite">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" aria-hidden="true"></div>
          <p className="text-muted-foreground">Loading journal data...</p>
        </div>
      </div>;
  }
  if (error) {
    return <div className="min-h-screen flex items-center justify-center" role="alert">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-destructive mb-4">Failed to load journal data</p>
              <Button onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>;
  }
  return <div className="min-h-screen bg-background">
      {/* Banner on white background */}
      <div className="bg-white py-4">
        <div className="container mx-auto px-4 max-w-7xl">
          <a 
            href="https://www.nosm.ca/library/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-block focus:outline-none focus:ring-2 focus:ring-nosm-primary rounded"
            aria-label="Visit NOSM University Health Sciences Library (opens in new tab)"
          >
            <img 
              src={nosmHslBanner} 
              alt="NOSM University Health Sciences Library" 
              className="h-12 md:h-16 w-auto"
            />
          </a>
        </div>
      </div>
      
      {/* Title on dark blue background */}
      <header className="bg-nosm-secondary py-6" role="banner">
        <div className="container mx-auto px-4 max-w-7xl">
          <h1 className="text-2xl md:text-3xl font-bold text-primary-foreground">APC Discount Finder</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Information Section */}
        <section aria-labelledby="about-heading">
          <Card className="mb-8 shadow-sm">
            <CardContent className="space-y-4 pt-6">
              <p className="text-foreground leading-relaxed">This tool lets you check if there is an APC discount available for a specific journal under NOSM University's current licensing agreements.</p>
              <p className="text-foreground leading-relaxed">
                This tool only lists journals included in our agreements. Many other journals, including open access journals that don't charge APCs, are not listed here.
              </p>
              <p className="text-foreground leading-relaxed">
                If you need help finding journals that fit your budget, visit the{' '}
                <a href="https://libraryguides.nosm.ca/wheretopublish" target="_blank" rel="noopener noreferrer" className="text-nosm-primary hover:text-nosm-secondary underline font-semibold focus:outline-none focus:ring-2 focus:ring-nosm-primary rounded" aria-label="Where to Publish guide (opens in new tab)">
                  Where to Publish LibGuide
                </a>{' '}
                or use our{' '}
                <a href="https://libraryguides.nosm.ca/wheretopublish/help" target="_blank" rel="noopener noreferrer" className="text-nosm-primary hover:text-nosm-secondary underline font-semibold focus:outline-none focus:ring-2 focus:ring-nosm-primary rounded" aria-label="Journal suggestion service (opens in new tab)">
                  journal suggestion service
                </a>.
              </p>
              <p className="text-foreground leading-relaxed">
                Questions? Email <a href="mailto:askthelibrary@nosm.ca" className="text-nosm-primary hover:text-nosm-secondary underline font-semibold">askthelibrary@nosm.ca</a>.
              </p>
              <div className="pt-3 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  Data last updated: {lastUpdated || 'Unknown'}
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Search Bar */}
        <section aria-labelledby="search-heading">
          <Card className="mb-6 shadow-sm border-t-4 border-t-nosm-primary">
            <CardHeader className="pb-3">
              <h2 className="text-xl font-semibold leading-none tracking-tight flex items-center gap-2 text-nosm-primary" id="search-heading">
                <Search className="h-5 w-5" aria-hidden="true" />
                Check for discounts
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Search by Journal Title or ISSN</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label htmlFor="search-input" className="sr-only">
                    Enter a journal title or ISSN and click 'search'
                  </label>
                  <div className="flex gap-2">
                    <Input 
                      id="search-input" 
                      value={searchTerm} 
                      onChange={e => setSearchTerm(e.target.value)} 
                      onKeyDown={e => {
                        if (e.key === 'Enter' && searchTerm.trim()) {
                          handleSearch();
                        }
                      }} 
                      className="flex-1 border-border focus:border-nosm-primary focus:ring-nosm-primary" 
                      aria-describedby="search-description" 
                      placeholder="Enter journal title or ISSN..." 
                    />
                    <Button 
                      onClick={handleSearch} 
                      disabled={!searchTerm.trim()} 
                      className="bg-nosm-primary hover:bg-nosm-secondary text-primary-foreground font-semibold px-6"
                    >
                      <Search className="h-4 w-4 mr-2" />
                      Search
                    </Button>
                  </div>
                  <div id="search-description" className="sr-only">
                    Enter a journal title or ISSN to check for available discounts. Search is case-insensitive and ignores special characters.
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Results Section */}
        {hasSearched && <section aria-labelledby="results-heading">
              <Card className="shadow-sm">
                <CardHeader className="border-b border-border">
                  <div className="flex flex-col gap-2">
                    <h2 className="text-xl font-semibold leading-none tracking-tight text-nosm-primary" id="results-heading">
                      Search Results 
                      <span className="sr-only">showing </span>
                      <span className="text-muted-foreground font-normal ml-2">({filteredJournals.length} journal{filteredJournals.length !== 1 ? 's' : ''})</span>
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Click the info icon to see discount eligibility criteria
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <div role="region" aria-live="polite" aria-label="Search results">
                    <ResultsTable journals={filteredJournals} />
                  </div>
                </CardContent>
              </Card>
          </section>}
      </main>
    </div>;
};
export default JournalSearchApp;