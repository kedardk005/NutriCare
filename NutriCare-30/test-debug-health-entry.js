import fetch from 'node-fetch';

const API_BASE = 'http://localhost:8081/api';

let authToken = null;

async function testHealthEntryDebug() {
  try {
    console.log('🔍 Debugging Health Entry Issues...\n');

    // Step 1: Register a test user
    console.log('1. Registering test user...');
    const registerResponse = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'debug-test@example.com',
        password: 'testpassword123',
        name: 'Debug Test User',
        role: 'pregnant'
      })
    });

    if (!registerResponse.ok) {
      const error = await registerResponse.json();
      console.log('❌ Registration failed:', error);
      return;
    }

    const registerData = await registerResponse.json();
    authToken = registerData.token;
    console.log('✅ User registered successfully');
    console.log('User ID:', registerData.user.id);

    // Step 2: Create a health entry directly
    console.log('\n2. Creating health entry directly...');
    const healthEntryData = {
      entryDate: new Date().toISOString().split('T')[0],
      age: 28,
      height: 165,
      weight: 65,
      bmi: 23.9,
      trimester: 2,
      hemoglobinLevel: 12.0,
      bloodSugar: 90,
      bloodPressure: {
        systolic: 120,
        diastolic: 80
      },
      vitaminD: 30,
      vitaminB12: 400,
      calcium: 9.5,
      ironLevels: {
        serumFerritin: 30
      },
      dietPreference: "vegetarian",
      activityLevel: "moderate",
      sleepHours: 8,
      waterIntake: 2.5
    };

    const healthEntryResponse = await fetch(`${API_BASE}/health/entries`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(healthEntryData)
    });

    if (!healthEntryResponse.ok) {
      const error = await healthEntryResponse.json();
      console.log('❌ Health entry creation failed:', error);
      return;
    }

    const savedHealthEntry = await healthEntryResponse.json();
    console.log('✅ Health entry created successfully');
    console.log('Health Entry ID:', savedHealthEntry._id);

    // Step 3: Check if health entry is retrievable
    console.log('\n3. Checking health entry retrieval...');
    const getHealthEntriesResponse = await fetch(`${API_BASE}/health/entries`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (getHealthEntriesResponse.ok) {
      const healthEntries = await getHealthEntriesResponse.json();
      console.log('✅ Health entries retrieved successfully');
      console.log('Total health entries:', healthEntries.length);
      console.log('Latest entry ID:', healthEntries[0]?._id);
    } else {
      console.log('❌ Failed to retrieve health entries');
    }

    // Step 4: Check analytics immediately after health entry creation
    console.log('\n4. Checking analytics after health entry...');
    const analyticsResponse = await fetch(`${API_BASE}/analytics/dashboard`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!analyticsResponse.ok) {
      const error = await analyticsResponse.json();
      console.log('❌ Analytics fetch failed:', error);
      return;
    }

    const analyticsData = await analyticsResponse.json();
    console.log('✅ Analytics fetched successfully');
    console.log('Has Health Data:', analyticsData.data.hasHealthData);
    console.log('Nutrition Score:', analyticsData.data.nutritionScore);
    console.log('Latest Health Entry:', analyticsData.data.latestHealthEntry);

    // Step 5: Create a diet plan
    console.log('\n5. Creating diet plan...');
    const dietPlanResponse = await fetch(`${API_BASE}/plans/save`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        healthEntryId: savedHealthEntry._id,
        planType: "ai_generated",
        status: "active",
        overallScore: 85,
        analysisDate: new Date().toISOString(),
        recommendations: [
          "Increase iron-rich foods",
          "Add more calcium sources"
        ],
        nutritionalInsights: {
          strengths: ["Good vitamin D levels", "Adequate water intake"],
          concerns: ["Low iron levels", "Below optimal calcium"],
          priorities: ["Iron supplementation", "Calcium-rich diet"]
        },
        weeklyMealPlan: {
          monday: {
            breakfast: {
              name: "Bajra roti with methi thepla",
              calories: 320,
              nutrients: ["Iron", "Folate", "Calcium"]
            },
            lunch: {
              name: "Toor dal with brown rice",
              calories: 480,
              nutrients: ["Iron", "Protein", "Folate"]
            },
            dinner: {
              name: "Jowar roti with palak paneer",
              calories: 520,
              nutrients: ["Protein", "Iron", "Calcium"]
            }
          }
        },
        supplements: [
          "Iron (18mg daily)",
          "Folic acid (400mcg)",
          "Vitamin D (1000 IU)"
        ],
        restrictions: [
          "Limit caffeine",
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
        isActive: true
      })
    });

    if (!dietPlanResponse.ok) {
      const error = await dietPlanResponse.json();
      console.log('❌ Diet plan creation failed:', error);
      return;
    }

    const savedPlan = await dietPlanResponse.json();
    console.log('✅ Diet plan created successfully');
    console.log('Plan ID:', savedPlan.data._id);

    // Step 6: Check analytics after plan creation
    console.log('\n6. Checking analytics after plan creation...');
    const finalAnalyticsResponse = await fetch(`${API_BASE}/analytics/dashboard`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (finalAnalyticsResponse.ok) {
      const finalAnalyticsData = await finalAnalyticsResponse.json();
      console.log('✅ Final analytics fetched successfully');
      console.log('Has Health Data:', finalAnalyticsData.data.hasHealthData);
      console.log('Has Active Plan:', finalAnalyticsData.data.hasActivePlan);
      console.log('Nutrition Score:', finalAnalyticsData.data.nutritionScore);
      console.log('Meal Completion:', finalAnalyticsData.data.mealCompletion);
    }

    console.log('\n🎉 Debug test completed!');

  } catch (error) {
    console.error('❌ Debug test failed:', error);
  }
}

testHealthEntryDebug();
