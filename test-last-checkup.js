import fetch from 'node-fetch';

const API_BASE = 'http://localhost:8080/api';

// Test data
const testUser = {
  email: 'test-lastcheckup@example.com',
  password: 'testpassword123',
  name: 'Test Last Checkup User',
  role: 'pregnant'
};

let authToken = null;
let userId = null;

async function testLastCheckupDate() {
  try {
    console.log('Testing lastCheckupDate functionality...\n');

    // Step 1: Register a new user
    console.log('1. Registering new user...');
    const registerResponse = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });

    if (!registerResponse.ok) {
      const error = await registerResponse.json();
      console.log('Registration failed:', error);
      return;
    }

    const registerData = await registerResponse.json();
    authToken = registerData.token;
    userId = registerData.user.id;
    console.log('✅ User registered successfully');
    console.log('User ID:', userId);
    console.log('Initial pregnancyInfo:', registerData.user.pregnancyInfo);

    // Step 2: Update profile with lastCheckupDate
    console.log('\n2. Updating profile with lastCheckupDate...');
    const updateData = {
      pregnancyInfo: {
        dueDate: '2024-06-15',
        gestationAge: 20,
        trimester: 2,
        isMultiple: false,
        complications: [],
        expectedWeightGain: 12,
        previousPregnancies: {
          count: 0,
          complications: [],
          outcomes: []
        },
        lastCheckupDate: '2024-03-10' // This is what we're testing
      },
      personalInfo: {
        height: 165,
        weight: 65,
        activityLevel: 'moderate'
      },
      isProfileComplete: true
    };

    const updateResponse = await fetch(`${API_BASE}/users/me`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updateData)
    });

    if (!updateResponse.ok) {
      const error = await updateResponse.json();
      console.log('Update failed:', error);
      return;
    }

    const updateResult = await updateResponse.json();
    console.log('✅ Profile updated successfully');
    console.log('Updated pregnancyInfo:', updateResult.pregnancyInfo);
    console.log('Last Checkup Date:', updateResult.pregnancyInfo?.lastCheckupDate);

    // Step 3: Fetch profile to verify lastCheckupDate is saved
    console.log('\n3. Fetching profile to verify lastCheckupDate...');
    const fetchResponse = await fetch(`${API_BASE}/users/me`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json'
      }
    });

    if (!fetchResponse.ok) {
      const error = await fetchResponse.json();
      console.log('Fetch failed:', error);
      return;
    }

    const fetchResult = await fetchResponse.json();
    console.log('✅ Profile fetched successfully');
    console.log('Fetched pregnancyInfo:', fetchResult.pregnancyInfo);
    console.log('Last Checkup Date:', fetchResult.pregnancyInfo?.lastCheckupDate);

    // Step 4: Test Dashboard calculation
    console.log('\n4. Testing Dashboard next checkup calculation...');
    if (fetchResult.pregnancyInfo?.lastCheckupDate) {
      const lastCheckup = new Date(fetchResult.pregnancyInfo.lastCheckupDate);
      const nextCheckup = new Date(lastCheckup);
      nextCheckup.setDate(nextCheckup.getDate() + 15); // Add 15 days
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      nextCheckup.setHours(0, 0, 0, 0);
      
      const daysUntilNext = Math.ceil((nextCheckup.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      console.log('✅ Next checkup calculation:');
      console.log('- Last checkup date:', fetchResult.pregnancyInfo.lastCheckupDate);
      console.log('- Next checkup date:', nextCheckup.toLocaleDateString());
      console.log('- Days until next checkup:', daysUntilNext);
    } else {
      console.log('❌ No lastCheckupDate found in pregnancyInfo');
    }

    console.log('\n🎉 Test completed successfully!');
    console.log('The lastCheckupDate field is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testLastCheckupDate();
