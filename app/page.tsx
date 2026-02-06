'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Loader2 } from 'lucide-react'
import { FiCopy, FiRefreshCw, FiUser, FiBriefcase, FiMessageSquare } from 'react-icons/fi'
import { copyToClipboard } from '@/lib/clipboard'

// TypeScript interfaces from actual agent response
interface GreetingResponse {
  status: string
  result: {
    greeting: string
    opening_line: string
    icebreaker: string
    tone_used: string
    communication_type: string
  }
  metadata: {
    agent_name: string
    timestamp: string
  }
}

interface FormData {
  name: string
  title: string
  company: string
  relationship: string
  tone: 'formal_executive' | 'professional_client'
  communicationType: string
}

export default function Home() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    title: '',
    company: '',
    relationship: '',
    tone: 'formal_executive',
    communicationType: 'email',
  })

  const [response, setResponse] = useState<GreetingResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState<{ greeting: boolean; opening: boolean; icebreaker: boolean }>({
    greeting: false,
    opening: false,
    icebreaker: false,
  })

  const handleGenerate = async () => {
    setLoading(true)
    try {
      // Construct message for the agent
      const message = `Generate a professional greeting for:
Name: ${formData.name}
Title: ${formData.title}
Company: ${formData.company}
Relationship History: ${formData.relationship}
Tone: ${formData.tone}
Communication Type: ${formData.communicationType}`

      const result = await callAIAgent(message, '698606ba4960d911281c76b7')

      if (result.success) {
        setResponse(result.response as GreetingResponse)
      }
    } catch (error) {
      console.error('Error generating greeting:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async (text: string, field: 'greeting' | 'opening' | 'icebreaker') => {
    await copyToClipboard(text)
    setCopied({ ...copied, [field]: true })
    setTimeout(() => {
      setCopied({ ...copied, [field]: false })
    }, 2000)
  }

  const getToneBadgeColor = (tone: string) => {
    return tone === 'formal_executive'
      ? 'bg-primary text-primary-foreground'
      : 'bg-accent text-accent-foreground'
  }

  const getToneLabel = (tone: string) => {
    return tone === 'formal_executive' ? 'Formal Executive' : 'Professional Client'
  }

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Professional Greeting Assistant
          </h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel - Input (40%) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Recipient Details Card */}
            <Card className="glass-card border-border/50 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <FiUser className="text-primary" />
                  Recipient Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">
                    Name
                  </Label>
                  <Input
                    id="name"
                    placeholder="e.g., John Smith"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="bg-background/80"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-medium">
                    Title
                  </Label>
                  <Input
                    id="title"
                    placeholder="e.g., Chief Technology Officer"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="bg-background/80"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company" className="text-sm font-medium">
                    Company
                  </Label>
                  <Input
                    id="company"
                    placeholder="e.g., TechCorp"
                    value={formData.company}
                    onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                    className="bg-background/80"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="relationship" className="text-sm font-medium">
                    Relationship History
                  </Label>
                  <Textarea
                    id="relationship"
                    placeholder="Brief notes about your relationship or previous interactions..."
                    value={formData.relationship}
                    onChange={(e) => setFormData(prev => ({ ...prev, relationship: e.target.value }))}
                    className="bg-background/80 min-h-[100px] resize-none"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Context Selection Card */}
            <Card className="glass-card border-border/50 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                  <FiBriefcase className="text-primary" />
                  Context Selection
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Tone</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={formData.tone === 'formal_executive' ? 'default' : 'outline'}
                      className="flex-1"
                      onClick={() => setFormData(prev => ({ ...prev, tone: 'formal_executive' }))}
                    >
                      Formal Executive
                    </Button>
                    <Button
                      variant={formData.tone === 'professional_client' ? 'default' : 'outline'}
                      className="flex-1"
                      onClick={() => setFormData(prev => ({ ...prev, tone: 'professional_client' }))}
                    >
                      Professional Client
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="communicationType" className="text-sm font-medium">
                    Communication Type
                  </Label>
                  <Select
                    value={formData.communicationType}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, communicationType: value }))}
                  >
                    <SelectTrigger id="communicationType" className="bg-background/80">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="meeting">Meeting Opener</SelectItem>
                      <SelectItem value="call">Call Introduction</SelectItem>
                      <SelectItem value="proposal">Proposal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={loading || !formData.name}
              className="w-full h-12 text-base font-medium shadow-lg"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <FiMessageSquare className="mr-2 h-5 w-5" />
                  Generate Greeting
                </>
              )}
            </Button>
          </div>

          {/* Right Panel - Output (60%) */}
          <div className="lg:col-span-3">
            <Card className="glass-card border-border/50 shadow-lg h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">Generated Content</CardTitle>
                  {response && (
                    <div className="flex items-center gap-2">
                      <Badge className={getToneBadgeColor(response.result.tone_used)}>
                        {getToneLabel(response.result.tone_used)}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleGenerate}
                        disabled={loading}
                        className="ml-2"
                      >
                        <FiRefreshCw className="h-4 w-4 mr-1" />
                        Regenerate
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {!response && !loading && (
                  <div className="flex items-center justify-center h-[500px] text-center">
                    <div className="space-y-3">
                      <FiMessageSquare className="h-16 w-16 text-muted-foreground mx-auto" />
                      <p className="text-muted-foreground text-lg">
                        Fill in the recipient details and click Generate Greeting
                      </p>
                    </div>
                  </div>
                )}

                {loading && (
                  <div className="flex items-center justify-center h-[500px]">
                    <div className="text-center space-y-4">
                      <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                      <p className="text-muted-foreground">Crafting your professional greeting...</p>
                    </div>
                  </div>
                )}

                {response && !loading && (
                  <div className="space-y-6">
                    {/* Greeting Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                          Greeting
                        </Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(response.result.greeting, 'greeting')}
                          className="h-8"
                        >
                          <FiCopy className="h-4 w-4 mr-1" />
                          {copied.greeting ? 'Copied!' : 'Copy'}
                        </Button>
                      </div>
                      <div className="bg-background/80 rounded-lg p-4 border border-border/50">
                        <p className="text-lg font-medium leading-relaxed">
                          {response.result.greeting}
                        </p>
                      </div>
                    </div>

                    {/* Opening Line Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                          Opening Line
                        </Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(response.result.opening_line, 'opening')}
                          className="h-8"
                        >
                          <FiCopy className="h-4 w-4 mr-1" />
                          {copied.opening ? 'Copied!' : 'Copy'}
                        </Button>
                      </div>
                      <div className="bg-background/80 rounded-lg p-4 border border-border/50">
                        <p className="leading-relaxed">
                          {response.result.opening_line}
                        </p>
                      </div>
                    </div>

                    {/* Icebreaker Section */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                          Icebreaker
                        </Label>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCopy(response.result.icebreaker, 'icebreaker')}
                          className="h-8"
                        >
                          <FiCopy className="h-4 w-4 mr-1" />
                          {copied.icebreaker ? 'Copied!' : 'Copy'}
                        </Button>
                      </div>
                      <div className="bg-accent/10 rounded-lg p-4 border border-accent/30">
                        <p className="leading-relaxed text-accent-foreground/90">
                          {response.result.icebreaker}
                        </p>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="pt-4 border-t border-border/50">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Communication Type: {response.result.communication_type}</span>
                        <span>{new Date(response.metadata.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
