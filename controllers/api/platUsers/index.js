'use strict';

var crypto = require('crypto');
var platUserModel = require('../../../models/platUser.js');
//var userModel = require('../../../models/wmbbusers.js');

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		platUserModel.getUsers(req.query.acco, function(err, result) {
			res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON
				.stringify(result) + '}');
		});
	});

};