import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, ArrowRight, Upload, Loader2, FileText, BookOpen } from "lucide-react";
import NetworkGridBackground from "@/components/NetworkGridBackground";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const UploadDocuments = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const [examConfig, setExamConfig] = useState<{
    examType: string;
    semester: string;
    course: string;
  } | null>(null);
  
  const [questionBankFile, setQuestionBankFile] = useState<File | null>(null);
  const [syllabusFile, setSyllabusFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [processingStatus, setProcessingStatus] = useState("");
  const [parsedTopics, setParsedTopics] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string>("questionBank");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    
    // Get data passed from the exam type selection page
    const state = location.state as { examType: string; semester: string; course: string } | null;
    
    if (!state) {
      toast({
        title: "Error",
        description: "No exam configuration provided",
        variant: "destructive",
      });
      navigate("/dashboard");
      return;
    }
    
    setExamConfig(state);
  }, [isAuthenticated, location.state, navigate, toast]);

  const handleQuestionBankChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Check file type
      if (!file.type.includes('pdf')) {
        toast({
          title: "Invalid file",
          description: "Please upload a PDF file for the question bank",
          variant: "destructive",
        });
        return;
      }
      
      setQuestionBankFile(file);
    }
  };

  const handleSyllabusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Check file type (allowing PDF or image formats)
      if (!file.type.includes('pdf') && !file.type.includes('image')) {
        toast({
          title: "Invalid file",
          description: "Please upload a PDF or image file for the syllabus",
          variant: "destructive",
        });
        return;
      }
      
      setSyllabusFile(file);
    }
  };

  const handleUpload = async () => {
    if (!questionBankFile) {
      toast({
        title: "Missing file",
        description: "Please upload a question bank document",
        variant: "destructive",
      });
      return;
    }
    
    if (!syllabusFile) {
      toast({
        title: "Missing file",
        description: "Please upload a syllabus document",
        variant: "destructive",
      });
      return;
    }
    
    setIsUploading(true);
    
    try {
      // Simulate upload progress
      const uploadInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 95) {
            clearInterval(uploadInterval);
            return 95;
          }
          return prev + 5;
        });
      }, 200);
      
      // Simulate API call for uploading files
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      clearInterval(uploadInterval);
      setUploadProgress(100);
      
      // Simulate processing status updates
      setProcessingStatus("Parsing syllabus...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProcessingStatus("Extracting topics...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProcessingStatus("Organizing question bank...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simulate parsed topics (in a real implementation, these would come from the AI model)
      const mockParsedTopics = [
        "Introduction to Operating Systems",
        "Process Management",
        "Memory Management",
        "File Systems",
        "I/O Systems",
        "Virtualization",
        "Distributed Systems",
        "Security and Protection"
      ];
      
      setParsedTopics(mockParsedTopics);
      
      toast({
        title: "Documents processed",
        description: "Question bank and syllabus have been uploaded and processed successfully",
      });
      
      // Wait a bit to show success state before proceeding
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Send extracted topics to the next page
      navigateToExamSetup(mockParsedTopics);
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "There was an error uploading and processing your documents",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      setProcessingStatus("");
    }
  };

  const navigateToExamSetup = (topics: string[]) => {
    if (!examConfig) return;
    
    const setupRoute = examConfig.examType === "CIE" ? "/cie-exam-setup" : "/semester-exam-setup";
    
    navigate(setupRoute, {
      state: {
        ...examConfig,
        topics: topics,
        hasQuestionBank: true
      },
    });
  };

  const goBack = () => {
    navigate("/exam-type-selection");
  };

  if (!examConfig) {
    return (
      <NetworkGridBackground>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-white">Loading...</div>
        </div>
      </NetworkGridBackground>
    );
  }

  return (
    <NetworkGridBackground>
      <div className="min-h-screen">
        <header className="bg-black/40 backdrop-blur-sm border-b border-cyan-500/20 shadow-sm">
          <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 flex items-center">
            <Button variant="ghost" size="sm" onClick={goBack} className="mr-4 text-cyan-100 hover:bg-cyan-900/30 hover:text-white">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-bold text-white">Upload Documents</h1>
          </div>
        </header>
        
        <main className="max-w-5xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            <Card className="mb-6 shadow-xl bg-black/40 backdrop-blur-sm border-cyan-500/30">
              <CardHeader>
                <CardTitle className="text-white">Upload Your Documents</CardTitle>
                <CardDescription className="text-cyan-100">
                  Provide your question bank and syllabus to generate questions tailored to your curriculum
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <Tabs defaultValue="questionBank" value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="w-full bg-black/30 border border-cyan-500/20">
                    <TabsTrigger 
                      value="questionBank" 
                      className="flex-1 data-[state=active]:bg-cyan-900/40 text-white"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      Question Bank
                    </TabsTrigger>
                    <TabsTrigger 
                      value="syllabus" 
                      className="flex-1 data-[state=active]:bg-cyan-900/40 text-white"
                    >
                      <BookOpen className="h-4 w-4 mr-2" />
                      Syllabus
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="questionBank" className="mt-4">
                    <div className="space-y-4">
                      <div className="border border-cyan-500/20 bg-black/30 rounded-lg p-6">
                        <div className="text-white mb-4">
                          <h3 className="text-lg font-medium mb-2">Question Bank</h3>
                          <p className="text-sm text-cyan-200/70">
                            Upload a PDF containing your existing question bank. This will be used to generate questions based on your specifications.
                          </p>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="flex flex-col space-y-2">
                            <Label htmlFor="questionBankFile" className="text-cyan-100">Upload Question Bank (PDF only)</Label>
                            <div className="flex items-center space-x-4">
                              <Input
                                id="questionBankFile"
                                type="file"
                                accept=".pdf"
                                onChange={handleQuestionBankChange}
                                className="hidden"
                              />
                              <div 
                                className={`flex-1 border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors bg-black/20 hover:bg-black/30 ${
                                  questionBankFile ? 'border-cyan-500/50' : 'border-cyan-500/20'
                                }`}
                                onClick={() => document.getElementById("questionBankFile")?.click()}
                              >
                                {questionBankFile ? (
                                  <div className="text-cyan-100">
                                    <FileText className="h-10 w-10 mx-auto mb-2 text-cyan-400" />
                                    <p className="text-lg font-medium">{questionBankFile.name}</p>
                                    <p className="text-sm text-cyan-200/70">
                                      {(questionBankFile.size / (1024 * 1024)).toFixed(2)} MB
                                    </p>
                                  </div>
                                ) : (
                                  <div className="text-cyan-200/70">
                                    <Upload className="h-10 w-10 mx-auto mb-2" />
                                    <p>Click to browse or drag and drop</p>
                                    <p className="text-xs mt-1">PDF format only</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-cyan-100 flex justify-end">
                            <Button 
                              type="button"
                              onClick={() => setActiveTab("syllabus")}
                              className="bg-cyan-600 hover:bg-cyan-500"
                              disabled={!questionBankFile}
                            >
                              Next: Syllabus
                              <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="syllabus" className="mt-4">
                    <div className="space-y-4">
                      <div className="border border-cyan-500/20 bg-black/30 rounded-lg p-6">
                        <div className="text-white mb-4">
                          <h3 className="text-lg font-medium mb-2">Syllabus</h3>
                          <p className="text-sm text-cyan-200/70">
                            Upload your course syllabus as a PDF or image. Our AI will extract topics to categorize questions.
                          </p>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="flex flex-col space-y-2">
                            <Label htmlFor="syllabusFile" className="text-cyan-100">Upload Syllabus (PDF or Image)</Label>
                            <div className="flex items-center space-x-4">
                              <Input
                                id="syllabusFile"
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={handleSyllabusChange}
                                className="hidden"
                              />
                              <div 
                                className={`flex-1 border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors bg-black/20 hover:bg-black/30 ${
                                  syllabusFile ? 'border-cyan-500/50' : 'border-cyan-500/20'
                                }`}
                                onClick={() => document.getElementById("syllabusFile")?.click()}
                              >
                                {syllabusFile ? (
                                  <div className="text-cyan-100">
                                    <BookOpen className="h-10 w-10 mx-auto mb-2 text-cyan-400" />
                                    <p className="text-lg font-medium">{syllabusFile.name}</p>
                                    <p className="text-sm text-cyan-200/70">
                                      {(syllabusFile.size / (1024 * 1024)).toFixed(2)} MB
                                    </p>
                                  </div>
                                ) : (
                                  <div className="text-cyan-200/70">
                                    <Upload className="h-10 w-10 mx-auto mb-2" />
                                    <p>Click to browse or drag and drop</p>
                                    <p className="text-xs mt-1">PDF or image formats (JPG, PNG)</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex justify-between">
                            <Button 
                              type="button"
                              onClick={() => setActiveTab("questionBank")}
                              variant="outline"
                              className="border-cyan-500/30 text-cyan-100 hover:bg-cyan-900/30"
                            >
                              <ArrowLeft className="mr-2 h-4 w-4" />
                              Back
                            </Button>
                            
                            <Button 
                              type="button"
                              onClick={handleUpload}
                              className="bg-cyan-600 hover:bg-cyan-500"
                              disabled={!questionBankFile || !syllabusFile || isUploading}
                            >
                              {isUploading ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Processing...
                                </>
                              ) : (
                                <>
                                  Upload and Process
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
                
                
                
                {parsedTopics.length > 0 && (
                  <div className="mt-6 border border-cyan-500/20 rounded-lg p-4 bg-black/20">
                    <h3 className="text-lg font-medium mb-2 text-cyan-100">Extracted Topics</h3>
                    <div className="grid grid-cols-2 gap-2">
                      {parsedTopics.map((topic, index) => (
                        <div key={index} className="bg-black/30 rounded p-2 text-white text-sm">
                          {topic}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex justify-end">
                      <Button 
                        onClick={() => navigateToExamSetup(parsedTopics)}
                        className="bg-cyan-600 hover:bg-cyan-500"
                      >
                        Continue to Exam Setup
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </NetworkGridBackground>
  );
};

export default UploadDocuments;