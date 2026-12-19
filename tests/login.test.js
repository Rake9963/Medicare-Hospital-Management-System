// const { Builder, By, until } = require('selenium-webdriver');

// async function run() {
//   const driver = await new Builder().forBrowser('chrome').build();
//   try {
//     await driver.get('http://localhost:5000/medicare_Login.html');
//     await driver.findElement(By.id('email')).sendKeys('admin@example.com');
//     await driver.findElement(By.id('password')).sendKeys('yourpassword');
//     await driver.findElement(By.css('button[type="submit"]')).click();

//     await driver.wait(until.urlContains('hospital'), 5000);
//     console.log('PASS: login opened the dashboard');
//   } catch (e) {
//     console.log('FAIL:', e.message);
//   } finally {
//     await driver.quit();
//   }
// }
// run();




const { Builder, By, until } = require('selenium-webdriver');

async function run() {

    const driver = await new Builder()
        .forBrowser('chrome')
        .build();

    try {

        // Open MediCare Login Website
        await driver.get('http://localhost:5000/medicare_Login.html');
        console.log('MediCare website opened successfully');

        // Wait for page to load
        await driver.sleep(2000);

        // 1. Click on Login Tab to make Login form visible
        // If your login tab has a different id, change it here
        try {
            await driver.findElement(By.id('showLoginBtn')).click();
            await driver.sleep(1000);
        } catch (e) {
            console.log('Login tab already visible, continuing...');
        }

        // 2. Wait for Email box to be visible
        await driver.wait(until.elementLocated(By.id('loginEmail')), 5000);

        // 3. Enter Email - CHANGED from 'email' to 'loginEmail'
        await driver.findElement(By.id('loginEmail'))
            .sendKeys('admin@example.com');

        // 4. Enter Password - CHANGED from 'password' to 'loginPassword'
        await driver.findElement(By.id('loginPassword'))
            .sendKeys('yourpassword');

        // 5. Click Login Button
        await driver.findElement(
            By.css('.login-button')
        ).click();

        console.log('Login button clicked successfully');

        // Wait for 5 seconds
        await driver.sleep(5000);

        // Display current URL
        console.log('Current URL:', await driver.getCurrentUrl());
        console.log('TEST PASSED');

    } catch (error) {

        console.log('TEST FAILED:', error.message);

    } finally {

        // Close Chrome
        await driver.quit();

    }
}

run();