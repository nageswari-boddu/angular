
const path = require('path');

// Reuse the Babel versions already installed with Angular's build tools.
const angularBuilderDir = path.dirname(
  require.resolve('@angular-devkit/build-angular/package.json')
);

const babelLoader = require.resolve('babel-loader', {
  paths: [angularBuilderDir]
});

const istanbulPlugin = require.resolve('babel-plugin-istanbul', {
  paths: [angularBuilderDir]
});

module.exports = {
  module: {
    rules: [
      {
        test: /\.ts$/,
        enforce: 'post',
        include: [path.resolve(__dirname, 'src')],
        exclude: [
          /node_modules/,
          /\.spec\.ts$/,
          /[\\/]test\.ts$/
        ],
        use: [
          {
            loader: babelLoader,
            options: {
              babelrc: false,
              configFile: false,
              sourceMaps: true,
              plugins: [
                [istanbulPlugin]
              ]
            }
          }
        ]
      }
    ]
  }
};
