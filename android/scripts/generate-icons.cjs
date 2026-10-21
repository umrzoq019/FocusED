// Keep native and web marks in sync with the same vector source and safe-area rules.
import('../../scripts/build-brand-icons.mjs').catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
