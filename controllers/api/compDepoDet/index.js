'use strict';

var wmbbuserModel = require('../../../models/wmbbusers.js');
var compDepoDetModel = require('../../../models/compDepoDet.js');

module.exports = function (router) {
	//列表
	router.get('/', function(req, res) {
		wmbbuserModel.checkToken(req.query.userName, req.query.token,  req.query.wxtoken, function(result, msg) {
			if (result) {
				compDepoDetModel.getcompDepoDetCount(req.query.comp, function(err, resultCount) {
					if (!err) {
					compDepoDetModel.getcompDepoDets(req.query.rowCount, req.query.pageIndex ,
						req.query.comp, function(err, result) {
							res.end('{"err":false,"errMsg":"","totalRows":' + resultCount[0].totalRows +
							  ',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
						});
					}
					else {
						res.end('{"err":true,"errMsg":"操作异常。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//新建
	router.post('/', function (req, res) {
		var balance;
		wmbbuserModel.checkToken(req.body.userName, req.body.token,  req.body.wxtoken, function(result, msg) {
			if (result) {
				compDepoDetModel.getResidual(req.body.comp, function(err,resResi){
					balance = resResi[0].residual + parseFloat(req.body.amount);
					compDepoDetModel.newcompDepoDet(req.body.comp,  req.body.amount, balance, function(err, result) {
						res.end('{"err":false,"errMsg":"","compDepoDet":' + result.insertId + '}');
					});
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};

