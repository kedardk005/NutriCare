import { downloadDietPlanAsText } from './client/utils/dietPlanPDF.js';

// Test data
const testDietPlan = {
  id: "plan_test_123",
  generatedAt: new Date().toISOString(),
  overallScore: 85,
  recommendations: [
    "Increase iron-rich foods due to low hemoglobin levels",
    "Add more calcium sources for bone health",
    "Include folate-rich foods for fetal development"
  ],
  nutritionalInsights: {
    strengths: ["Good vitamin D levels", "Adequate water intake"],
    concerns: ["Low iron levels", "Below optimal calcium"],
    priorities: ["Iron supplementation", "Calcium-rich diet"]
  },
  weeklyMealPlan: {
    monday: {
      breakfast: {
        name: "Iron-fortified cereal with berries",
        calories: 320,
        nutrients: ["Iron", "Folate", "Vitamin C"]
      },
      lunch: {
        name: "Spinach and chickpea curry",
        calories: 480,
        nutrients: ["Iron", "Protein", "Folate"]
      },
      dinner: {
        name: "Salmon with quinoa",
        calories: 520,
        nutrients: ["Protein", "Omega-3", "Calcium"]
      }
    }
  },
  supplements: [
    "Iron (18mg daily)",
    "Folic acid (400mcg)",
    "Vitamin D (1000 IU)"
  ],
  restrictions: [
    "Limit caffeine with iron-rich meals",
    "Avoid raw fish",
    "Moderate sodium intake"
  ],
  dailyTargets: {
    calories: 2200,
    protein: 75,
    iron: 27,
    calcium: 1000,
    folate: 600,
    vitaminD: 600
  },
  healthData: {
    age: 28,
    height: 165,
    weight: 65,
    trimester: 2,
    dietPreference: "vegetarian"
  }
};

console.log('Testing diet plan download functionality...');

try {
  const success = downloadDietPlanAsText(testDietPlan);
  if (success) {
    console.log('✅ Text download test successful!');
  } else {
    console.log('❌ Text download test failed!');
  }
} catch (error) {
  console.error('❌ Download test error:', error);
}
