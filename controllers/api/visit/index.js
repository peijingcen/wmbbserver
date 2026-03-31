'use strict';

var visitModel = require('../../../models/visit.js');


module.exports = function (router) {
	
	//新建
	router.post('/', function (req, res) {
		if (req.body.visitqq) {
			visitModel.newQQvisit( req.body.qq, function(err, resAdd) {
				if (!err) {
					res.end('{"err":false,"errMsg":"","visit":' + resAdd.insertId + '}');
				}
				else {
					res.end('{"err":true,"errMsg":"添加失败。"}');
				}
			});			
		} else if (req.body.visitlogin) {
			visitModel.newvisit( req.body.user, function(err, resAdd) {
				if (!err) {
					res.end('{"err":false,"errMsg":"","visit":' + resAdd.insertId + '}');
				}
				else {
					res.end('{"err":true,"errMsg":"添加失败。"}');
				}
			});			
		} 
	});	

};

