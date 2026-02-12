import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ExternalLink, Info, ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { Journal } from '../services/journalService';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

// Universal criteria that applies to most publishers (except JMIR Publications)
const universalCriteria = 'Article must be accepted before December 31, 2026';

// Publishers that don't use the universal criteria
const publishersWithoutUniversalCriteria = ['JMIR Publications'];

const publisherCriteria: Record<string, string[]> = {
  'Cambridge University Press': [
    'Must be corresponding author',
    'Must list NOSM University as affiliation',
    'Applies only to research articles, review articles, rapid communications, brief reports, case reports'
  ],
  'Elsevier': [
    'Must be corresponding author',
    'Must list NOSM University as affiliation',
    'Applies only to case reports, data in briefs, full length articles, micro-articles, original software publication, practice guidelines, protocols, review articles, replication studies, short communications, short surveys, video articles'
  ],
  'Oxford University Press': [
    'Must be corresponding author',
    'Must list NOSM University as affiliation',
    'Applies only to research articles, review articles, brief reports, case reports'
  ],
  'Sage': [
    'Must be corresponding author',
    'Must use @nosm.ca email address',
    'Includes but is not limited to original research papers, review papers, brief communications, short reports, case reports. Does not include items published in supplements, errata, book reviews, editorials, published abstracts, call for papers, news items, or similar'
  ],
  'Taylor & Francis': [
    'Must be corresponding author',
    'Must list NOSM University as affiliation',
    'Applies only to original research articles. Does not include editorials, announcements, book reviews'
  ],
  'Wiley': [
    'Must be responsible corresponding author',
    'Must use @nosm.ca email address',
    'Must list NOSM University as affiliation',
    'Applies only to case studies, commentaries, data articles, education, lectures, methods or protocols, perspectives, practice and policies, rapid publications, research articles, short communications, technical notes'
  ],
  'JMIR Publications': [
    'Must be corresponding author',
    'Must list NOSM University as affiliation',
    '[Fill out the form](https://landingpage.jmirpublications.com/jmir-publications-and-crkn) to receive discount code prior to paying APC'
  ]
};

// Helper function to get all criteria for a publisher (including universal where applicable)
const getAllCriteria = (publisher: string): string[] => {
  const publisherSpecific = publisherCriteria[publisher] || [];
  if (publishersWithoutUniversalCriteria.includes(publisher)) {
    return publisherSpecific;
  }
  return [universalCriteria, ...publisherSpecific];
};

// Helper function to render criteria text with clickable links
// Supports markdown-style links: [text](url)
const renderCriterionWithLinks = (criterion: string) => {
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  const parts: (string | JSX.Element)[] = [];
  let lastIndex = 0;
  let match;

  while ((match = linkRegex.exec(criterion)) !== null) {
    // Add text before the link
    if (match.index > lastIndex) {
      parts.push(criterion.slice(lastIndex, match.index));
    }
    // Add the link
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="text-nosm-primary underline hover:text-nosm-primary/80"
      >
        {match[1]}
      </a>
    );
    lastIndex = match.index + match[0].length;
  }

  // Add remaining text after last link
  if (lastIndex < criterion.length) {
    parts.push(criterion.slice(lastIndex));
  }

  return parts.length > 0 ? parts : criterion;
};

interface ResultsTableProps {
  journals: Journal[];
}

const ResultsTable: React.FC<ResultsTableProps> = ({ journals }) => {
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const resultsPerPage = 50;

  const getDiscountBadgeVariant = (discount: string) => {
    const numericDiscount = parseInt(discount.replace(/[^0-9]/g, ''));
    if (numericDiscount >= 50) return 'default';
    if (numericDiscount >= 25) return 'secondary';
    return 'outline';
  };

  const handleJournalLinkClick = (homepage: string) => {
    if (homepage) {
      window.open(homepage, '_blank', 'noopener,noreferrer');
    }
  };

  const toggleRow = (index: number) => {
    setExpandedRows(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  // Calculate pagination
  const totalPages = Math.ceil(journals.length / resultsPerPage);
  const startIndex = (currentPage - 1) * resultsPerPage;
  const endIndex = startIndex + resultsPerPage;
  const paginatedJournals = journals.slice(startIndex, endIndex);

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | 'ellipsis')[] = [];
    const maxPagesToShow = 7;
    
    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) pages.push(i);
        pages.push('ellipsis');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('ellipsis');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('ellipsis');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  if (journals.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground text-lg">No journals found matching your criteria.</p>
        <p className="text-muted-foreground text-sm mt-2">Try adjusting your search terms or filters.</p>
      </div>
    );
  }

  // Mobile card view component
  const MobileCardView = () => (
    <div className="space-y-4 md:hidden">
      {paginatedJournals.map((journal, index) => {
        const actualIndex = startIndex + index;
        const criteria = getAllCriteria(journal.publisher);
        const hasCriteria = criteria.length > 0;
        
        return (
          <div key={actualIndex} className="rounded-lg border border-border bg-card overflow-hidden">
            {/* Card Header */}
            <div className="bg-nosm-primary p-4">
              <h3 className="font-semibold text-primary-foreground text-sm leading-tight">
                {journal.title}
              </h3>
            </div>
            
            {/* Card Body */}
            <div className="p-4 space-y-3">
              {/* ISSN */}
              <div className="flex justify-between items-start">
                <span className="text-xs font-medium text-muted-foreground uppercase">ISSN / eISSN</span>
                <span className="text-sm text-right">{journal.issn || '-'} / {journal.e_issn || '-'}</span>
              </div>
              
              {/* Publisher */}
              <div className="flex justify-between items-start">
                <span className="text-xs font-medium text-muted-foreground uppercase">Publisher</span>
                <span className="text-sm text-right">{journal.publisher}</span>
              </div>
              
              {/* Discount */}
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-muted-foreground uppercase">NOSM Discount</span>
                <Badge variant={getDiscountBadgeVariant(journal.nosm_discount)} className="text-xs bg-nosm-gold text-nosm-secondary border-nosm-gold font-semibold">
                  {journal.nosm_discount}
                </Badge>
              </div>
              
              {/* OA Model */}
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-muted-foreground uppercase">OA Model</span>
                <Badge variant="outline" className="text-xs border-nosm-primary text-nosm-primary">
                  {journal.oa_model}
                </Badge>
              </div>
              
              {/* Website */}
              {journal.homepage && (
                <div className="flex justify-between items-center">
                  <span className="text-xs font-medium text-muted-foreground uppercase">Website</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2 text-nosm-primary"
                    onClick={() => handleJournalLinkClick(journal.homepage)}
                  >
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Visit
                  </Button>
                </div>
              )}
              
              {/* Eligibility Criteria (Collapsible) */}
              {hasCriteria && (
                <div className="pt-2 border-t border-border">
                  <button
                    onClick={() => toggleRow(actualIndex)}
                    className="flex items-center justify-between w-full text-left py-2"
                  >
                    <span className="text-xs font-medium text-muted-foreground uppercase">Eligibility Criteria</span>
                    {expandedRows.has(actualIndex) ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                  
                  {expandedRows.has(actualIndex) && (
                    <div className="bg-secondary rounded-md p-3 mt-2 border-l-4 border-l-nosm-gold">
                      <ul className="space-y-2 text-sm">
                        {criteria.map((criterion, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="text-nosm-gold mt-0.5 font-bold">•</span>
                            <span className="text-foreground">{renderCriterionWithLinks(criterion)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  // Desktop table view
  const DesktopTableView = () => (
    <div className="hidden md:block rounded-md border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-nosm-primary hover:bg-nosm-primary">
            <TableHead className="w-[400px] text-primary-foreground font-semibold">
              Journal Title
            </TableHead>
            <TableHead className="text-primary-foreground font-semibold">
              ISSN / eISSN
            </TableHead>
            <TableHead className="w-[140px] text-primary-foreground font-semibold">
              Publisher
            </TableHead>
            <TableHead className="w-[100px] text-primary-foreground font-semibold">
              Eligibility
            </TableHead>
            <TableHead className="text-primary-foreground font-semibold">
              NOSM Discount
            </TableHead>
            <TableHead className="text-primary-foreground font-semibold">
              <div className="flex items-center gap-1">
                OA Model
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <HelpCircle className="h-4 w-4 text-primary-foreground/70 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-xs bg-popover text-popover-foreground">
                      <p className="font-semibold mb-1">Gold journals</p>
                      <p className="text-sm mb-2">Fully OA. APC payment is required.</p>
                      <p className="font-semibold mb-1">Hybrid journals</p>
                      <p className="text-sm">Publish both OA and paywalled content. APC payment is only required for OA.</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </TableHead>
            <TableHead className="w-[80px] text-primary-foreground font-semibold">
              Website
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedJournals.map((journal, index) => {
            const actualIndex = startIndex + index;
            const criteria = getAllCriteria(journal.publisher);
            const hasCriteria = criteria.length > 0;
            
            return (
              <React.Fragment key={actualIndex}>
                <TableRow className="hover:bg-muted/50">
                  <TableCell className="font-medium">
                    <div className="max-w-[380px]">
                      <p className="truncate" title={journal.title}>
                        {journal.title}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[180px]">
                      <p className="truncate" title={`${journal.issn || '-'} / ${journal.e_issn || '-'}`}>
                        {journal.issn || '-'} / {journal.e_issn || '-'}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-[130px]">
                      <p className="truncate" title={journal.publisher}>
                        {journal.publisher}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => toggleRow(actualIndex)}
                      aria-label={`${expandedRows.has(actualIndex) ? 'Collapse' : 'Expand'} eligibility criteria`}
                    >
                      <Info className="h-4 w-4" />
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Badge variant={getDiscountBadgeVariant(journal.nosm_discount)} className="text-xs bg-nosm-gold text-nosm-secondary border-nosm-gold font-semibold">
                      {journal.nosm_discount}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs border-nosm-primary text-nosm-primary">
                      {journal.oa_model}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {journal.homepage ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => handleJournalLinkClick(journal.homepage)}
                        aria-label={`Visit ${journal.title} homepage`}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                </TableRow>
                {hasCriteria && expandedRows.has(actualIndex) && (
                  <TableRow>
                    <TableCell colSpan={7} className="bg-secondary border-l-4 border-l-nosm-gold">
                      <div className="py-3 px-4">
                        <h4 className="font-semibold text-sm mb-2 text-nosm-primary">Eligibility Criteria for {journal.publisher}</h4>
                        <ul className="space-y-1 text-sm">
                          {criteria.map((criterion, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-nosm-gold mt-0.5 font-bold">•</span>
                              <span className="text-foreground">{renderCriterionWithLinks(criterion)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="space-y-4">
      <MobileCardView />
      <DesktopTableView />
      
      {totalPages > 1 && (
        <div className="flex flex-col items-center gap-2">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
              
              {getPageNumbers().map((page, idx) => (
                <PaginationItem key={idx}>
                  {page === 'ellipsis' ? (
                    <PaginationEllipsis />
                  ) : (
                    <PaginationLink
                      onClick={() => setCurrentPage(page)}
                      isActive={currentPage === page}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  )}
                </PaginationItem>
              ))}
              
              <PaginationItem>
                <PaginationNext
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
          <div className="text-sm text-muted-foreground">
            Showing {startIndex + 1}-{Math.min(endIndex, journals.length)} of {journals.length} results
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsTable;
