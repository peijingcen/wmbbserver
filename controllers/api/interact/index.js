'use strict';

var interactModel = require('../../../models/interact.js');

module.exports = function (router) {
	router.get('/', function(req, res) {		
		interactModel.getinteracts(req.query.Type, function(err, result) {
			if (!err&&result.length>0) {
				console.log('result='+JSON.stringify(result));
				res.end('{"err":false,"errMsg":"","interact":' + JSON.stringify(result[0]) + '}');					
			} else {
				res.end('{"err":true,"errMsg":"","interact":""}');
			}
		});
	});
	
	router.get('/Vague/', function(req, res) {		
		interactModel.getinteractslike(req.query.Type, function(err, result) {
			if (!err&&result.length>0) {
				console.log('result='+JSON.stringify(result));
				res.end('{"err":false,"errMsg":"","interact":' + JSON.stringify(result) + '}');					
			} else {
				res.end('{"err":true,"errMsg":"","interact":""}');
			}
		});
	});	
	
};