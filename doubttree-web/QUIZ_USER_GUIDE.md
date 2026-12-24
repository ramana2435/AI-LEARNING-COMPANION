# Enhanced Quiz System - User Guide

## How to Use the New Quiz Features

### Step 1: Select Number of Questions
When you open the Quiz section, you'll see 4 buttons at the top:
- **5** - Quick quiz (5 minutes)
- **10** - Standard quiz (10 minutes) ⭐ Default
- **15** - Extended quiz (15 minutes)
- **20** - Long quiz (20 minutes)

Click any button to select how many questions you want.

### Step 2: Enter Your Topic
Type the topic you want to be tested on, for example:
- "JavaScript Arrays"
- "Machine Learning Basics"
- "React Hooks"
- "Quantum Physics"

### Step 3: (Optional) Paste Content
If you have specific content you want the quiz based on, paste it in the text area:
- Notes from a lecture
- Article or blog post
- Documentation
- Study material

### Step 4: Generate Quiz
Click the **"Generate AI Quiz"** button. The AI will:
- Create exactly the number of questions you selected
- Generate multiple-choice questions with 4 options each
- Vary difficulty (Easy, Medium, Hard)
- Base questions on your topic and content

### Step 5: Take the Quiz
Once generated, the quiz interface will show:

#### Top Bar (Always Visible)
- Quiz title and question count
- **Timer** counting down (1 minute per question)
- Security status indicator

#### Scrollable Questions
- All questions shown at once (like Google Forms)
- Each question shows:
  - Question number (1, 2, 3...)
  - Difficulty badge (Easy/Medium/Hard)
  - Question text
  - 4 answer options (A, B, C, D)
- Click any option to select your answer
- Selected answers are highlighted in purple with a checkmark

#### Bottom Bar (Always Visible)
- Progress: "X of Y questions answered"
- **Submit Quiz** button
  - Disabled until all questions answered
  - Turns green when ready

### Step 6: Submit and See Results
After answering all questions:
1. Click the **Submit Quiz** button
2. Your results screen shows:
   - **Score percentage** (Green card)
   - **Time taken** (Blue card)
   - **Violations count** (Purple card)
   - Pass/Fail status (60% to pass)

### Step 7: View Rankings
Click **View Rankings** to see:
- All your past quiz attempts
- Scores, times, and dates
- Medal indicators (🥇🥈🥉)
- Overall statistics

## Features Explained

### Timer System
- **Dynamic**: Adjusts based on question count
- **1 minute per question** formula
- **Color coding**:
  - Green/Blue: Plenty of time
  - Red (blinking): Less than 1 minute remaining
- **Auto-submit**: When timer reaches 0:00

### Anti-Cheat System
The quiz monitors for:
- **Tab switches**: Switching to another browser tab
- **Fullscreen exits**: Exiting fullscreen mode
- **Maximum violations**: 3 warnings
- **Consequences**: Auto-submit after 3 violations

### Scrolling
- Smooth scrolling through all questions
- Sticky header keeps timer visible
- Sticky footer keeps submit button accessible
- Works perfectly with any question count

### Question Difficulty
- 🟢 **Easy**: Fundamental concepts
- 🟡 **Medium**: Intermediate knowledge
- 🔴 **Hard**: Advanced concepts

## Tips for Best Results

1. **Choose appropriate question count**
   - New topic? Start with 5 questions
   - Regular practice? Use 10 questions
   - Deep testing? Try 15-20 questions

2. **Provide specific topics**
   - Good: "React useState and useEffect hooks"
   - Better: "Advanced React Hooks patterns"
   - Best: "React Hooks" + paste relevant documentation

3. **Time management**
   - You have 1 minute per question
   - Don't rush - think carefully
   - All questions visible - can review easily

4. **Answer all questions**
   - Scroll through all questions first
   - Answer the easy ones quickly
   - Return to difficult ones
   - Watch the progress counter

5. **Stay focused**
   - Keep the quiz in fullscreen
   - Don't switch tabs
   - Minimize distractions

## Keyboard Shortcuts
- **Scroll**: Mouse wheel or arrow keys
- **Select answer**: Click with mouse
- **Submit**: Click button (no keyboard shortcut to prevent accidents)

## Common Questions

**Q: Can I change the number of questions after generating?**
A: No, you need to reset and generate a new quiz with the desired count.

**Q: What if the AI fails to generate questions?**
A: Fallback questions are automatically provided based on your topic.

**Q: Can I pause the quiz?**
A: No, the timer runs continuously once started. Plan accordingly.

**Q: How is my score calculated?**
A: (Correct answers / Total questions) × 100 = Score %

**Q: Where is my quiz data stored?**
A: Locally in your browser using Zustand with persistence.

**Q: Can I retake a quiz?**
A: Yes! Click "Try Again" or generate a new quiz on the same topic.

**Q: Why can't I see all questions?**
A: Make sure to scroll down - all questions are there!

**Q: The submit button is disabled?**
A: You must answer ALL questions before submitting.

## Troubleshooting

### Quiz won't generate
- Check your internet connection (AI requires API access)
- Ensure you entered a topic or content
- Wait a few seconds - generation takes time

### Scrollbar not visible
- The scrollbar appears when content overflows
- Try generating more questions (15 or 20)
- Use mouse wheel to scroll

### Timer not counting down
- Refresh the page and try again
- Ensure JavaScript is enabled
- Check browser console for errors

### Can't click submit
- Answer ALL questions first
- Check the progress counter
- Scroll down to find unanswered questions

## Getting Help
If you encounter issues:
1. Check this guide first
2. Try refreshing the page
3. Clear browser cache
4. Generate a new quiz
5. Check browser console (F12) for errors

---

**Enjoy your enhanced quiz experience!** 🎓✨
