'use strict';

var lgPageModel = require('../../../models/lgPage.js');
var visitModel = require('../../../models/visit.js');

module.exports = function (router) {

  router.get('/enqus/', function(req, res) {
    lgPageModel.getEnqus(function (err, result) {
    	visitModel.newvisit(0);
      res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
    });
  });

  router.get('/conss/', function(req, res) {
    lgPageModel.getConss(function (err, result) {
      res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
    });
  });

  router.get('/servDisps/', function(req, res) {
    lgPageModel.getServDisps(function (err, result) {
      res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
    });
  });

  router.get('/cabDisps/', function(req, res) {
    lgPageModel.getCabDisps(function (err, result) {
      res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
    });
  });

  router.get('/advas/', function(req, res) {
    lgPageModel.getAdvas(function (err, result) {
      res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
    });
  });

  router.get('/conts/', function(req, res) {
    lgPageModel.getConts(function (err, result) {
      res.end('{\"err\":false,\"errMsg\":\"\",\"rows\":' + JSON.stringify(result) + '}');
    });
  });
  
  router.post('/visit/', function (req, res) {
		visitModel.newvisit( req.body.user, function(err, resAdd) {
		  if (!err) {
		    res.end('{"err":false,"errMsg":"","visit":' + resAdd.insertId + '}');
		  }
		  else {
		    res.end('{"err":true,"errMsg":"添加失败。"}');
		  }
		});	
	});	
};
