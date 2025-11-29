import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Download, Loader2, FileText, Check, X } from "lucide-react";
import NetworkGridBackground from "@/components/NetworkGridBackground";

interface QuestionConfig {
  questionId: string;
  level: string;
  marks: number;
  includeC: boolean;
  topic: string;
  co?: number; // Only for semester end exams
}

const GenerateQuestions = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  
  const [generatedQuestions, setGeneratedQuestions] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [examData, setExamData] = useState<{
    examConfig: { 
      examType: string; 
      semester: string; 
      course: string;
      topics?: string[];
      hasQuestionBank?: boolean;
    };
    questionConfigs: QuestionConfig[];
    numQuestions: number;
    useQuestionBank: boolean;
  } | null>(null);
  
  const [selectedQuestions, setSelectedQuestions] = useState<Record<string, string>>({});
  const [step, setStep] = useState<"generating" | "selecting" | "finalizing">("generating");
  const [generatedQuestionOptions, setGeneratedQuestionOptions] = useState<Record<string, string[]>>({});
  const [finalQuestionPaper, setFinalQuestionPaper] = useState<string>("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    
    // Get data passed from the setup page
    const state = location.state as {
      examConfig: { 
        examType: string; 
        semester: string; 
        course: string;
        topics?: string[];
        hasQuestionBank?: boolean;
      };
      questionConfigs: QuestionConfig[];
      numQuestions: number;
      useQuestionBank: boolean;
    } | null;
    
    if (!state) {
      toast({
        title: "Error",
        description: "No exam configuration provided",
        variant: "destructive",
      });
      navigate("/dashboard");
      return;
    }
    
    setExamData(state);
    
    // Auto-generate questions when the component loads
    generateQuestionsWithAI(state);
  }, [isAuthenticated, location.state, navigate, toast]);

  const generateQuestionsWithAI = async (data: {
    examConfig: { 
      examType: string; 
      semester: string; 
      course: string;
      topics?: string[];
      hasQuestionBank?: boolean;
    };
    questionConfigs: QuestionConfig[];
    numQuestions: number;
    useQuestionBank: boolean;
  }) => {
    setIsGenerating(true);
    setStep("generating");
    
    try {
      // Simulate initial loading progress
      setUploadProgress(0);
      const uploadInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 95) {
            clearInterval(uploadInterval);
            return 95;
          }
          return prev + 5;
        });
      }, 200);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Simulate processing steps
      setProcessingStatus("Analyzing question requirements...");
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setProcessingStatus(data.useQuestionBank 
        ? "Searching question bank for matching questions..." 
        : "Generating questions with AI model...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProcessingStatus(data.useQuestionBank 
        ? "Filtering and ranking questions by relevance..." 
        : "Optimizing questions for selected topics...");
      await new Promise(resolve => setTimeout(resolve, 700));
      
      clearInterval(uploadInterval);
      setUploadProgress(100);
      
      // Get active questions (those that will be included in the exam)
      const activeQuestions = data.questionConfigs.filter(
        q => !q.questionId.endsWith('c') || q.includeC
      );
      
      // Generate options for each question
      const options: Record<string, string[]> = {};
      
      for (const question of activeQuestions) {
        options[question.questionId] = [];
        
        for (let i = 0; i < data.numQuestions; i++) {
          const questionText = generateSingleQuestion(
            data.examConfig.course,
            question.topic,
            question.level,
            question.marks,
            question.co
          );
          
          options[question.questionId].push(questionText);
        }
      }
      
      // Set the generated question options
      setGeneratedQuestionOptions(options);
      
      // Create a text representation for display
      const optionsText = formatQuestionOptions(data, options);
      setGeneratedQuestions(optionsText);
      
      // Initialize selectedQuestions with the first option for each question
      const initialSelection: Record<string, string> = {};
      for (const qId in options) {
        if (options[qId].length > 0) {
          initialSelection[qId] = options[qId][0];
        }
      }
      setSelectedQuestions(initialSelection);
      
      setStep("selecting");
      
      toast({
        title: "Questions Generated",
        description: data.useQuestionBank 
          ? "Questions have been retrieved from your question bank based on your criteria."
          : "AI has successfully generated questions based on your configuration",
      });
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "There was an error generating questions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
      setProcessingStatus("");
    }
  };

  const generateSingleQuestion = (
    course: string, 
    topic: string,
    level: string, 
    marks: number,
    co: number | undefined
  ) => {
    // Create topic-based question templates for different types
    const topicTemplates: Record<string, string[]> = {
      "Introduction to Operating Systems": [
        "Explain the role of the operating system as an interface between user applications and hardware.",
        "Describe the evolution of operating systems from batch processing to modern multi-user systems.",
        "Compare and contrast the monolithic and microkernel architectures of operating systems.",
        "Explain the concept of system calls and their importance in operating systems.",
        "Define multiprogramming and discuss its benefits in modern operating systems."
      ],
      "Process Management": [
        "Explain the concept of a process and how it differs from a program.",
        "Describe the different states in a process lifecycle and the transitions between them.",
        "Compare the various CPU scheduling algorithms with appropriate examples.",
        "Explain the critical section problem and solutions to achieve mutual exclusion.",
        "Discuss the concept of deadlock and strategies for deadlock prevention."
      ],
      "Memory Management": [
        "Explain the concept of virtual memory and its advantages.",
        "Describe the working of demand paging and its role in virtual memory management.",
        "Compare and contrast the various page replacement algorithms.",
        "Explain the concept of thrashing and strategies to prevent it.",
        "Discuss the segmentation approach to memory management and its advantages."
      ],
      "File Systems": [
        "Describe the structure and organization of a typical file system.",
        "Explain the different file allocation methods and their respective advantages.",
        "Compare and contrast the various directory structures used in file systems.",
        "Discuss the techniques for file sharing and protection in multi-user systems.",
        "Explain journaling file systems and their advantages over traditional file systems."
      ],
      "I/O Systems": [
        "Explain the general structure of I/O systems in modern operating systems.",
        "Describe the concept of device drivers and their role in I/O operations.",
        "Compare polling, interrupt-driven I/O, and DMA in terms of CPU utilization.",
        "Discuss the various techniques for disk scheduling and their performance implications.",
        "Explain the concept of RAID and its different levels for improving I/O performance."
      ],
      "Virtualization": [
        "Explain the concept of virtualization and its benefits in modern computing.",
        "Describe the working of hypervisors and their types.",
        "Compare and contrast full virtualization and paravirtualization techniques.",
        "Discuss the challenges in virtualizing memory and I/O resources.",
        "Explain container-based virtualization and how it differs from traditional VM-based virtualization."
      ],
      "Distributed Systems": [
        "Explain the characteristics and challenges of distributed operating systems.",
        "Describe the various communication mechanisms in distributed systems.",
        "Compare centralized, distributed, and hybrid naming services.",
        "Discuss the issues of clock synchronization in distributed systems.",
        "Explain the concept of distributed mutual exclusion and its algorithms."
      ],
      "Security and Protection": [
        "Explain the security threats faced by modern operating systems.",
        "Describe the concept of authentication and various authentication mechanisms.",
        "Compare discretionary and mandatory access control mechanisms.",
        "Discuss the role of encryption in enhancing operating system security.",
        "Explain the concept of trusted operating systems and their implementation."
      ]
    };
    
    // Default to Process Management if the topic is not found
    const templates = topicTemplates[topic] || topicTemplates["Process Management"];
    
    // Select a template based on difficulty and create some randomization
    const seed = (level.length + marks + (co || 0)) % templates.length;
    const baseIndex = (seed + Math.floor(Math.random() * templates.length)) % templates.length;
    
    // Modify the question slightly based on difficulty
    let question = templates[baseIndex];
    
    if (level === "easy") {
      // For easy questions, make them more straightforward
      question = question.replace("Compare and contrast", "List");
      question = question.replace("Discuss", "Briefly describe");
      question = question.replace("Explain", "Define");
    } else if (level === "hard") {
      // For hard questions, make them more analytical
      question = question.replace("Describe", "Critically analyze");
      question = question.replace("Explain", "Evaluate");
      question = question.replace("Compare", "Critically compare");
      // Add an application component
      if (!question.includes("with examples") && !question.includes("application")) {
        question += " Illustrate with real-world applications.";
      }
    }
    
    return question;
  };

  const formatQuestionOptions = (
    data: {
      examConfig: { 
        examType: string; 
        semester: string; 
        course: string;
        topics?: string[];
        hasQuestionBank?: boolean;
      };
      questionConfigs: QuestionConfig[];
      numQuestions: number;
      useQuestionBank: boolean;
    },
    options: Record<string, string[]>
  ) => {
    let formattedText = "";
    
    // Add header
    formattedText += data.useQuestionBank
      ? "QUESTION OPTIONS FROM QUESTION BANK\n"
      : "AI-GENERATED QUESTION OPTIONS\n";
    formattedText += "===========================\n\n";
    
    // Get active questions and sort them by ID for consistent ordering
    const activeQuestions = data.questionConfigs
      .filter(q => !q.questionId.endsWith('c') || q.includeC)
      .sort((a, b) => a.questionId.localeCompare(b.questionId));
    
    // Format options for each question
    for (const question of activeQuestions) {
      formattedText += `### QUESTION ${question.questionId.toUpperCase()} OPTIONS\n`;
      formattedText += `Topic: ${question.topic}\n`;
      formattedText += `Difficulty: ${question.level}\n`;
      formattedText += `Marks: ${question.marks}\n\n`;
      
      // Add each option
      const questionOptions = options[question.questionId] || [];
      for (let i = 0; i < questionOptions.length; i++) {
        formattedText += `Option ${i + 1}:\n${questionOptions[i]}\n\n`;
      }
      
      formattedText += "--------------------------------\n\n";
    }
    
    return formattedText;
  };

  const handleSelectQuestion = (questionId: string, optionText: string) => {
    setSelectedQuestions(prev => ({
      ...prev,
      [questionId]: optionText
    }));
  };

  const finalizeQuestionPaper = () => {
    if (!examData) return;
    
    const { examConfig, questionConfigs } = examData;
    
    // Get course name from course code
    const courseMap: Record<string, string> = {
      "ML": "Machine Learning",
      "ACN": "Advanced Computer Networks",
      "DCN": "Data Communication Networks", 
      "DL": "Deep Learning",
      "DS": "Data Structures",
      "DBMS": "Database Management Systems",
      "AI": "Artificial Intelligence",
      "OS": "Operating Systems"
    };
    
    const courseName = courseMap[examConfig.course] || examConfig.course;
    
    let questionPaper = "";
    
    // Add header
    questionPaper += `${examConfig.examType === "CIE" ? "CONTINUOUS INTERNAL EVALUATION" : "SEMESTER END EXAMINATION"}\n`;
    questionPaper += `SEMESTER: ${examConfig.semester}\n`;
    questionPaper += `COURSE: ${courseName} (${examConfig.course})\n\n`;
    
    if (examConfig.examType === "CIE") {
      // For CIE, organize by sections (1, 2, 3)
      questionPaper += "Answer all questions. Each section carries 15 marks.\n\n";
      
      const sections = [1, 2, 3];
      
      for (const section of sections) {
        questionPaper += `SECTION ${section}:\n\n`;
        
        // Get questions for this section
        const sectionQuestions = questionConfigs
          .filter(q => q.questionId.startsWith(section.toString()) && (!q.questionId.endsWith('c') || q.includeC))
          .sort((a, b) => a.questionId.localeCompare(b.questionId));
        
        // Add each question part
        for (const question of sectionQuestions) {
          const questionPart = question.questionId[1]; // 'a', 'b', or 'c'
          questionPaper += `${section}${questionPart.toUpperCase()}. `;
          
          // Add the selected question text
          if (selectedQuestions[question.questionId]) {
            questionPaper += selectedQuestions[question.questionId];
          } else {
            questionPaper += "Question text not available.";
          }
          
          questionPaper += ` [${question.marks} Marks]\n\n`;
        }
        
        questionPaper += "\n";
      }
    } else {
      // For Semester End, organize by Course Outcomes (COs 1-5)
      questionPaper += "Answer one full question from each module. Each module carries 20 marks.\n\n";
      
      const cos = [1, 2, 3, 4, 5];
      
      for (const co of cos) {
        questionPaper += `MODULE ${co} (CO${co}):\n\n`;
        
        // Each CO has 2 question sets (e.g., questions 1 and 2 for CO1)
        for (let setIdx = 1; setIdx <= 2; setIdx++) {
          const questionNum = (co - 1) * 2 + setIdx;
          
          // Get questions for this set
          const questionSet = questionConfigs
            .filter(q => parseInt(q.questionId) === questionNum && (!q.questionId.endsWith('c') || q.includeC))
            .sort((a, b) => a.questionId.localeCompare(b.questionId));
          
          questionPaper += `Question ${questionNum}:\n`;
          
          // Add each question part
          for (const question of questionSet) {
            const questionPart = question.questionId.slice(-1); // 'a', 'b', or 'c'
            questionPaper += `${questionNum}${questionPart.toUpperCase()}. `;
            
            // Add the selected question text
            if (selectedQuestions[question.questionId]) {
              questionPaper += selectedQuestions[question.questionId];
            } else {
              questionPaper += "Question text not available.";
            }
            
            questionPaper += ` [${question.marks} Marks]\n\n`;
          }
          
          questionPaper += "\n";
        }
      }
    }
    
    setFinalQuestionPaper(questionPaper);
    setStep("finalizing");
  };

  const handleDownload = () => {
    const textToDownload = step === "finalizing" ? finalQuestionPaper : generatedQuestions;
    
    if (!textToDownload) return;
    
    const blob = new Blob([textToDownload], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.href = url;
    a.download = step === "finalizing" 
      ? 'final_question_paper.txt' 
      : 'generated_question_options.txt';
    
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Download Started",
      description: `Your ${step === "finalizing" ? "question paper" : "question options"} is being downloaded as a text file.`,
    });
  };

  const handleRegenerateQuestions = () => {
    if (examData) {
      generateQuestionsWithAI(examData);
    }
  };

  const goBack = () => {
    if (step === "finalizing") {
      setStep("selecting");
      return;
    }
    
    const backRoute = examData?.examConfig.examType === "CIE" 
      ? "/cie-exam-setup" 
      : "/semester-exam-setup";
      
    navigate(backRoute, { state: examData?.examConfig });
  };

  if (!examData) {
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
              {step === "finalizing" ? "Back to Selection" : "Back"}
            </Button>
            <h1 className="text-2xl font-bold text-white">
              {step === "generating" && "Generating Questions..."}
              {step === "selecting" && "Select Questions"}
              {step === "finalizing" && "Final Question Paper"}
            </h1>
          </div>
        </header>
        
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <div className="px-4 py-6 sm:px-0">
            {step === "generating" && (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-12 w-12 animate-spin text-cyan-400 mb-6" />
                <h3 className="text-xl font-medium text-white mb-2">Generating questions...</h3>
                
                {isGenerating && (
                  <div className="mt-6 space-y-3 w-full max-w-md">
                    <div className="flex justify-between text-sm text-cyan-100">
                      <span>Uploading and processing documents</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="bg-black/30" />
                    {processingStatus && (
                      <p className="text-sm text-cyan-200 animate-pulse">
                        {processingStatus}
                      </p>
                    )}
                  </div>
                )}
                
                <p className="text-cyan-200 text-center max-w-md mt-4">
                  {examData.useQuestionBank 
                    ? "Retrieving and filtering questions from your question bank based on your criteria..."
                    : "Our AI model is creating customized questions based on your specifications..."}
                </p>
              </div>
            )}
            
            {step === "selecting" && !isGenerating && (
              <>
                <Card className="mb-6 bg-black/40 backdrop-blur-sm border-cyan-400/30 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-white">Select Questions for Your Paper</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-cyan-100 mb-4">
                      For each question, review the available options and select the one you want to include in your final question paper.
                    </p>
                    
                    <div className="space-y-8 mt-6">
                      {Object.keys(generatedQuestionOptions).sort().map((questionId) => {
                        const options = generatedQuestionOptions[questionId];
                        const questionConfig = examData.questionConfigs.find(q => q.questionId === questionId);
                        
                        if (!questionConfig || options.length === 0) return null;
                        
                        return (
                          <div key={questionId} className="border border-cyan-500/20 rounded-lg p-4 bg-black/30">
                            <div className="mb-3">
                              <h3 className="text-lg font-medium text-white">Question {questionId.toUpperCase()}</h3>
                              <div className="flex flex-wrap gap-2 mt-1">
                                <div className="px-2 py-1 bg-cyan-900/30 rounded text-xs text-cyan-100">
                                  Topic: {questionConfig.topic}
                                </div>
                                <div className="px-2 py-1 bg-cyan-900/30 rounded text-xs text-cyan-100">
                                  Difficulty: {questionConfig.level}
                                </div>
                                <div className="px-2 py-1 bg-cyan-900/30 rounded text-xs text-cyan-100">
                                  Marks: {questionConfig.marks}
                                </div>
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                              {options.map((optionText, index) => (
                                <div 
                                  key={`${questionId}-option-${index}`}
                                  className={`flex p-3 rounded-md cursor-pointer transition-colors ${
                                    selectedQuestions[questionId] === optionText 
                                      ? 'bg-cyan-900/50 border border-cyan-500'
                                      : 'bg-black/40 border border-cyan-500/20 hover:bg-black/50'
                                  }`}
                                  onClick={() => handleSelectQuestion(questionId, optionText)}
                                >
                                  <div className="flex-1">
                                    <p className="text-white">{optionText}</p>
                                  </div>
                                  <div className="flex items-center ml-4">
                                    {selectedQuestions[questionId] === optionText ? (
                                      <Check className="h-5 w-5 text-cyan-400" />
                                    ) : (
                                      <div className="h-5 w-5 rounded-full border border-cyan-500/30"></div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <div className="flex justify-between mt-8">
                      <Button 
                        variant="outline" 
                        onClick={handleRegenerateQuestions}
                        className="border-cyan-500/30 text-cyan-100 hover:bg-cyan-900/30"
                      >
                        <Loader2 className="h-4 w-4 mr-2" />
                        Regenerate Options
                      </Button>
                      
                      <Button 
                        onClick={finalizeQuestionPaper}
                        className="bg-cyan-600 hover:bg-cyan-500"
                      >
                        Create Final Question Paper
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
            
            {step === "finalizing" && (
              <Card className="mb-6 bg-black/40 backdrop-blur-sm border-cyan-400/30 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex justify-between items-center text-white">
                    <span>Final Question Paper</span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={handleDownload}
                      className="text-cyan-100 hover:bg-cyan-900/30 hover:text-white border-cyan-500/30"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea 
                    value={finalQuestionPaper} 
                    readOnly
                    className="font-mono min-h-[60vh] text-sm bg-black/40 border-cyan-500/30 text-white"
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </NetworkGridBackground>
  );
};

export default GenerateQuestions;