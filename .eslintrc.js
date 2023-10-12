module.exports = {
    extends: ['./node_modules/@yandex/ymaps3-cli/.eslintrc.js'],
    "overrides": [
        {
            "files": ["example/common.js"],
            "rules": {
                "@typescript-eslint/no-unused-vars": ["off"]
            }
        }
    ]
};
