const fs = require('node:fs')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin')
const htmlPages = require('./webpack.pages.js')
const Typography = require('./typography.js')

const webpack = require('webpack')
const path = require('path')

module.exports = {
  entry: {
    projects: './src/javascripts/projects.js',
    index: './src/javascripts/index.js',
    services: './src/javascripts/services.js',
    team: './src/javascripts/team.js',
    architect: './src/javascripts/architect.js',
    brief: './src/javascripts/brief-react.jsx'
  },
  output: {
    // Keep stable filenames in docs while invalidating cached bundles on GitHub Pages.
    filename: '[name].js?[contenthash:8]',
    path: path.resolve('.', 'docs')
  },
  module: {
    rules: [
      { test: /\.pdf$/i, type: 'asset/resource', generator: { filename: '[name][ext]' } },
      {
        test: /\.(js|jsx)$/i,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react']
          }
        }
      },
      {
        test: /\.css$/,
        exclude: /node_modules/,
        use: [MiniCssExtractPlugin.loader, 'css-loader', 'postcss-loader']
      },
      {
        test: /\.html$/i,
        loader: 'html-loader',
        options: {
          preprocessor(html, context) {
            if (!html.includes('<!-- site-footer -->')) return html
            const footer = path.resolve(__dirname, '../src/footer.html')
            context.addDependency(footer)
            return html.replace('<!-- site-footer -->', fs.readFileSync(footer, 'utf8'))
          }
        }
      },
      {
        test: /\.(png|jpg|jpeg|gif|svg|webp)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'images/[name][ext][query]'
        }
      },
      {
        test: /(?:\.(ttf|otf|woff|woff2)|OFL\.txt)$/i,
        type: 'asset/resource',
        generator: {
          filename: 'fonts/[name][ext][query]'
        }
      }
    ]
  },
  plugins: [
    new MiniCssExtractPlugin({ filename: '[name].css?[contenthash:8]' }),
    ...htmlPages,
    new Typography()
  ],
  optimization: {
    minimizer: ['...', new CssMinimizerPlugin()]
  },
  resolve: {
    fallback: {
      stream: require.resolve('stream-browserify')
    }
  }
}
