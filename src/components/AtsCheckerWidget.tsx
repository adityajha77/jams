import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { CheckSquare } from 'lucide-react';

const AtsCheckerWidget: React.FC = () => {
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [matchResult, setMatchResult] = useState('');
  const [matchPercentage, setMatchPercentage] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleCheckATS = async () => {
    setLoading(true);
    setMatchResult('Checking ATS compatibility...');
    setMatchPercentage(0);

    const resumeKeywords = new Set(resumeText.toLowerCase().split(/\W+/).filter(word => word.length > 2));
    const jobKeywords = new Set(jobDescription.toLowerCase().split(/\W+/).filter(word => word.length > 2));

    const matchedKeywords: string[] = [];
    const missingKeywords: string[] = [];

    jobKeywords.forEach(keyword => {
      if (resumeKeywords.has(keyword)) {
        matchedKeywords.push(keyword);
      } else {
        missingKeywords.push(keyword);
      }
    });

    const totalJobKeywords = jobKeywords.size;
    const calculatedMatchPercentage = totalJobKeywords > 0 ? (matchedKeywords.length / totalJobKeywords) * 100 : 0;
    setMatchPercentage(calculatedMatchPercentage);

    setMatchResult(`
      Matched Keywords: ${matchedKeywords.length > 0 ? matchedKeywords.join(', ') : 'None'}

      Missing Keywords: ${missingKeywords.length > 0 ? missingKeywords.join(', ') : 'None'}

      Suggestions:
      - Ensure your resume includes keywords directly from the job description.
      - Use action verbs and quantify your achievements.
      - Tailor your resume for each application.
    `);
    setLoading(false);
  };

  return (
    <Card className="gradient-card border-border/50 shadow-elegant">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium">Resume ATS Checker</CardTitle>
        <CheckSquare className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
          <div>
            <Label htmlFor="resume-text-widget">Your Resume Text</Label>
            <Textarea
              id="resume-text-widget"
              placeholder="Paste your resume text here..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={8}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="job-description-widget">Job Description</Label>
            <Textarea
              id="job-description-widget"
              placeholder="Paste the job description here..."
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={8}
              className="mt-1"
            />
          </div>
        </div>
        <Button onClick={handleCheckATS} disabled={loading || !resumeText || !jobDescription} className="mt-4 w-full">
          {loading ? 'Checking...' : 'Check ATS Compatibility'}
        </Button>

        {matchResult && (
          <>
            <Separator className="my-4" />
            <div className="text-center mb-4">
              <h3 className="text-2xl font-bold text-foreground">Match Score: {matchPercentage.toFixed(2)}%</h3>
            </div>
            <div>
              <h4 className="text-md font-semibold mb-2">Analysis Details:</h4>
              <pre className="whitespace-pre-wrap p-4 bg-card rounded-md text-sm text-foreground border border-border/30">
                {matchResult}
              </pre>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default AtsCheckerWidget;
