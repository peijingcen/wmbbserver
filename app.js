
module.exports = function() {
    var express = require('express');
    var fs = require('fs');
    var path = require('path');
    var FileStreamRotator = require('file-stream-rotator');
    var favicon = require('serve-favicon');
    var logger = require('morgan');
    var bodyParser = require('body-parser');
    var schedule = require("node-schedule");   //定时器需要
    
    var history = require('connect-history-api-fallback');

    
    /*
    var cookieParser = require('cookie-parser');
    var session = require('express-session');
    */
    var multipart = require('./middleware/multipart');
    var methodOverride = require('method-override');
    var enrouten = require('express-enrouten');
	var Timers = require('./Timers/Timers');
	
    var app = express();
    
    // view engine setup
    var template = require('art-template');
    template.config('base', '');
    template.config('extname', '.html');
    app.engine('.html', template.__express);
    app.set('view engine', 'html');

    // uncomment after placing your favicon in /public
    //app.use(favicon(__dirname + '/public/favicon.ico'));

    //logger
    var logDirectory = __dirname + '/logs';
    fs.existsSync(logDirectory) || fs.mkdirSync(logDirectory);
    var accessLogStream = FileStreamRotator.getStream({
        filename: logDirectory + '/access-%DATE%.log',
        frequency: 'daily',
        verbose: false
    });
    app.use(logger('combined', {stream: accessLogStream}));

    app.use(bodyParser.json());
    app.use(methodOverride());
    app.use(bodyParser.urlencoded({ extended: false }));
    app.use(multipart());
    /*
    app.use(cookieParser());
    app.use(session({
        secret: '3w9o0fhsdvnkdhwe',
        resave: false,
        saveUninitialized: false
    }));
    */
    app.use(express.static('public'));
    app.use('/api/', function (req, res, next) {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');
        res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type');
        next();
    });

    app.use(enrouten({ directory: 'controllers' }));


    // catch 404 and forward to error handler
    app.use(function (req, res, next) {
        var err = new Error('Not Found');
        err.status = 404;
        next(err);
    });

    // error handlers

    // development error handler
    // will print stacktrace
    if (app.get('env') === 'development') {
        app.use(function (err, req, res, next) {
            res.status(err.status || 500);
            res.render('error', {
                message: err.message,
                error: err
            });
        });
    }

    // production error handler
    // no stacktraces leaked to user
	app.use(function (err, req, res, next) {
		res.status(err.status || 500);
		res.render('error', {
			message: err.message,
			error: {}
		});
	});

	//Timers();

    return app;
};


